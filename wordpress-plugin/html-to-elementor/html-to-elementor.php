<?php
/**
 * Plugin Name: HTML to Elementor
 * Description: Convert any HTML into native Elementor templates instantly.
 * Version: 2.0.0
 * Author: Your Name
 * Requires PHP: 7.4
 * Requires at least: 5.8
 * License: GPL-2.0-or-later
 * Text Domain: html-to-elementor
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

if ( ! defined( 'HTEL_VERSION' ) )    define( 'HTEL_VERSION',    '2.0.0' );
if ( ! defined( 'HTEL_PLUGIN_DIR' ) ) define( 'HTEL_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
if ( ! defined( 'HTEL_PLUGIN_URL' ) ) define( 'HTEL_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
if ( ! defined( 'HTEL_API_URL' ) )    define( 'HTEL_API_URL',    'https://YOUR-API-DOMAIN.com' );

require_once HTEL_PLUGIN_DIR . 'includes/class-admin.php';
require_once HTEL_PLUGIN_DIR . 'includes/class-converter.php';

add_action( 'plugins_loaded', function() {
    $admin     = new HTEL_Admin();
    $converter = new HTEL_Converter();
    $admin->register();
    $converter->register();
});
