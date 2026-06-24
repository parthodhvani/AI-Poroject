<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

class HTEL_Admin {

    public function register() {
        add_action( 'admin_menu',            array( $this, 'add_menu' ) );
        add_action( 'admin_init',            array( $this, 'register_settings' ) );
        add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
    }

    public function add_menu() {
        add_menu_page(
            'HTML to Elementor',
            'HTML to Elementor',
            'edit_posts',
            'html-to-elementor',
            array( $this, 'render_page' ),
            'dashicons-html',
            30
        );
    }

    public function register_settings() {
        register_setting( 'htel_settings', 'htel_api_url', array(
            'type'              => 'string',
            'sanitize_callback' => 'esc_url_raw',
            'default'           => HTEL_API_URL,
        ));
        register_setting( 'htel_settings', 'htel_api_key', array(
            'type'              => 'string',
            'sanitize_callback' => 'sanitize_text_field',
            'default'           => '',
        ));
    }

    public function enqueue_assets( $hook ) {
        if ( strpos( $hook, 'html-to-elementor' ) === false ) {
            return;
        }
        wp_enqueue_style( 'htel-admin', HTEL_PLUGIN_URL . 'assets/css/admin.css', array(), HTEL_VERSION );
        wp_enqueue_script( 'htel-admin', HTEL_PLUGIN_URL . 'assets/js/admin.js', array( 'jquery' ), HTEL_VERSION, true );
        wp_localize_script( 'htel-admin', 'HTEL', array(
            'ajaxUrl' => admin_url( 'admin-ajax.php' ),
            'nonce'   => wp_create_nonce( 'htel_nonce' ),
        ));
    }

    public function render_page() {
        $api_url = get_option( 'htel_api_url', HTEL_API_URL );
        $api_key = get_option( 'htel_api_key', '' );
        require HTEL_PLUGIN_DIR . 'templates/admin-page.php';
    }
}
