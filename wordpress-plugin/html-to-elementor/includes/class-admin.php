<?php
namespace HTEL;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Admin UI: menu page, settings, and asset enqueueing.
 */
class Admin {

	const MENU_SLUG  = 'html-to-elementor';
	const OPTION_KEY = 'htel_api_url';

	public function register() {
		add_action( 'admin_menu', array( $this, 'add_menu' ) );
		add_action( 'admin_init', array( $this, 'register_settings' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
	}

	public function add_menu() {
		add_management_page(
			__( 'HTML to Elementor', 'html-to-elementor' ),
			__( 'HTML to Elementor', 'html-to-elementor' ),
			'edit_posts',
			self::MENU_SLUG,
			array( $this, 'render_page' )
		);
	}

	public function register_settings() {
		register_setting(
			'htel_settings',
			self::OPTION_KEY,
			array(
				'type'              => 'string',
				'sanitize_callback' => 'esc_url_raw',
				'default'           => 'http://localhost:3000',
			)
		);
	}

	public function enqueue_assets( $hook ) {
		if ( 'tools_page_' . self::MENU_SLUG !== $hook ) {
			return;
		}

		wp_enqueue_style(
			'htel-admin',
			HTEL_PLUGIN_URL . 'assets/css/admin.css',
			array(),
			HTEL_VERSION
		);

		wp_enqueue_script(
			'htel-admin',
			HTEL_PLUGIN_URL . 'assets/js/admin.js',
			array( 'jquery' ),
			HTEL_VERSION,
			true
		);

		wp_localize_script(
			'htel-admin',
			'HTEL',
			array(
				'ajaxUrl' => admin_url( 'admin-ajax.php' ),
				'nonce'   => wp_create_nonce( 'htel_nonce' ),
			)
		);
	}

	public function render_page() {
		$api_url = get_option( self::OPTION_KEY, 'http://localhost:3000' );
		require HTEL_PLUGIN_DIR . 'templates/admin-page.php';
	}
}
