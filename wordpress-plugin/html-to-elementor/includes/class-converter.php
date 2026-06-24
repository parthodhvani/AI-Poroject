<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

class HTEL_Converter {

    public function register() {
        add_action( 'wp_ajax_htel_convert', array( $this, 'ajax_convert' ) );
    }

    public function ajax_convert() {
        check_ajax_referer( 'htel_nonce', 'nonce' );

        if ( ! current_user_can( 'edit_posts' ) ) {
            wp_send_json_error( array( 'message' => 'Permission denied.' ) );
        }

        $html_b64 = isset( $_POST['html_b64'] ) ? wp_unslash( $_POST['html_b64'] ) : '';
        $html     = base64_decode( $html_b64, true );
        $title    = isset( $_POST['title'] ) ? sanitize_text_field( wp_unslash( $_POST['title'] ) ) : 'Imported Page';

        if ( ! $html ) {
            wp_send_json_error( array( 'message' => 'No HTML provided.' ) );
        }

        $api_url = trailingslashit( get_option( 'htel_api_url', HTEL_API_URL ) );
        $api_key = get_option( 'htel_api_key', '' );

        $response = wp_remote_post(
            $api_url . 'api/convert',
            array(
                'timeout' => 120,
                'headers' => array(
                    'Content-Type'  => 'application/json',
                    'Authorization' => 'Bearer ' . $api_key,
                ),
                'body' => wp_json_encode( array(
                    'html'   => $html,
                    'title'  => $title,
                    'domain' => home_url(),
                )),
            )
        );

        if ( is_wp_error( $response ) ) {
            wp_send_json_error( array(
                'message' => 'API connection failed: ' . $response->get_error_message() .
                             ' — Check the API URL in Settings.'
            ));
        }

        $code = (int) wp_remote_retrieve_response_code( $response );
        $body = json_decode( wp_remote_retrieve_body( $response ), true );

        if ( 200 !== $code || empty( $body['success'] ) ) {
            $msg = isset( $body['error'] ) ? $body['error'] : 'Conversion failed (HTTP ' . $code . ')';
            wp_send_json_error( array( 'message' => $msg ) );
        }

        $content = isset( $body['template']['content'] ) ? $body['template']['content'] : array();
        $fonts   = isset( $body['template']['page_settings']['fonts'] ) ? $body['template']['page_settings']['fonts'] : array();
        $post_id = $this->save_elementor_template( $content, $title, $fonts );

        if ( ! $post_id || is_wp_error( $post_id ) ) {
            wp_send_json_error( array( 'message' => 'Failed to save template in WordPress.' ) );
        }

        wp_send_json_success( array(
            'template_id'   => $post_id,
            'edit_url'      => admin_url( 'post.php?post=' . $post_id . '&action=elementor' ),
            'library_url'   => admin_url( 'edit.php?post_type=elementor_library' ),
            'element_count' => isset( $body['meta']['element_count'] ) ? (int) $body['meta']['element_count'] : 0,
        ));
    }

    private function save_elementor_template( $content, $title, $fonts ) {
        $post_id = wp_insert_post( array(
            'post_title'  => $title,
            'post_type'   => 'elementor_library',
            'post_status' => 'publish',
        ));

        if ( is_wp_error( $post_id ) || ! $post_id ) {
            return false;
        }

        update_post_meta( $post_id, '_elementor_data',          wp_slash( wp_json_encode( $content ) ) );
        update_post_meta( $post_id, '_elementor_edit_mode',     'builder' );
        update_post_meta( $post_id, '_elementor_template_type', 'page' );
        update_post_meta( $post_id, '_elementor_version',       '3.21.0' );
        update_post_meta( $post_id, '_wp_page_template',        'elementor_canvas' );

        if ( ! empty( $fonts ) ) {
            update_post_meta( $post_id, '_elementor_css', array(
                'time'                 => time(),
                'fonts'                => array_values( $fonts ),
                'icons'                => array(),
                'dynamic_elements_ids' => array(),
                'status'               => '',
            ));
        }

        wp_set_object_terms( $post_id, 'page', 'elementor_library_type' );
        return $post_id;
    }
}
