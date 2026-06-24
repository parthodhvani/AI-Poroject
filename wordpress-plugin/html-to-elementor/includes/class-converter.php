<?php
namespace HTEL;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Bridges the WordPress admin to the conversion API and persists the result
 * as a native Elementor library template.
 */
class Converter {

	public function register() {
		add_action( 'wp_ajax_htel_convert', array( $this, 'ajax_convert' ) );
	}

	public function ajax_convert() {
		check_ajax_referer( 'htel_nonce', 'nonce' );

		if ( ! current_user_can( 'edit_posts' ) ) {
			wp_send_json_error( array( 'message' => __( 'Insufficient permissions.', 'html-to-elementor' ) ) );
		}

		$html_b64 = isset( $_POST['html_b64'] ) ? wp_unslash( $_POST['html_b64'] ) : '';
		$html     = base64_decode( $html_b64 );
		$title    = isset( $_POST['title'] ) ? sanitize_text_field( wp_unslash( $_POST['title'] ) ) : 'Untitled';

		if ( empty( $html ) ) {
			wp_send_json_error( array( 'message' => __( 'No HTML provided.', 'html-to-elementor' ) ) );
		}

		$api_url  = trailingslashit( get_option( Admin::OPTION_KEY, 'http://localhost:3000' ) );
		$endpoint = $api_url . 'api/convert';

		$response = wp_remote_post(
			$endpoint,
			array(
				'timeout' => 120,
				'headers' => array( 'Content-Type' => 'application/json' ),
				'body'    => wp_json_encode(
					array(
						'html'   => $html,
						'title'  => $title,
						'domain' => home_url(),
					)
				),
			)
		);

		if ( is_wp_error( $response ) ) {
			wp_send_json_error( array( 'message' => $response->get_error_message() ) );
		}

		$code = wp_remote_retrieve_response_code( $response );
		$body = json_decode( wp_remote_retrieve_body( $response ), true );

		if ( 200 !== (int) $code || empty( $body['success'] ) ) {
			$message = isset( $body['error'] ) ? $body['error'] : __( 'Conversion failed.', 'html-to-elementor' );
			wp_send_json_error( array( 'message' => $message ) );
		}

		$template = $body['template'];
		$content  = isset( $template['content'] ) ? $template['content'] : array();
		$fonts    = isset( $template['page_settings']['fonts'] ) ? $template['page_settings']['fonts'] : array();

		$post_id = $this->save_elementor_template( $content, $title, $fonts );

		if ( is_wp_error( $post_id ) || ! $post_id ) {
			wp_send_json_error( array( 'message' => __( 'Failed to save Elementor template.', 'html-to-elementor' ) ) );
		}

		$element_count = isset( $body['meta']['element_count'] ) ? (int) $body['meta']['element_count'] : 0;

		wp_send_json_success(
			array(
				'template_id'   => $post_id,
				'edit_url'      => admin_url( 'post.php?post=' . $post_id . '&action=elementor' ),
				'element_count' => $element_count,
			)
		);
	}

	/**
	 * Persist Elementor content as an elementor_library page template.
	 *
	 * @param array  $content Elementor content tree.
	 * @param string $title   Template title.
	 * @param array  $fonts   Detected fonts (stored for reference).
	 * @return int|\WP_Error Post ID on success.
	 */
	public function save_elementor_template( $content, $title, $fonts = array() ) {
		$post_id = wp_insert_post(
			array(
				'post_title'  => $title,
				'post_type'   => 'elementor_library',
				'post_status' => 'publish',
			)
		);

		if ( is_wp_error( $post_id ) || ! $post_id ) {
			return $post_id;
		}

		update_post_meta( $post_id, '_elementor_data', wp_slash( wp_json_encode( $content ) ) );
		update_post_meta( $post_id, '_elementor_edit_mode', 'builder' );
		update_post_meta( $post_id, '_elementor_template_type', 'page' );
		update_post_meta( $post_id, '_elementor_version', '3.21.0' );
		update_post_meta( $post_id, '_wp_page_template', 'elementor_canvas' );

		if ( ! empty( $fonts ) ) {
			update_post_meta( $post_id, '_htel_fonts', $fonts );
		}

		wp_set_object_terms( $post_id, 'page', 'elementor_library_type' );

		return $post_id;
	}
}
