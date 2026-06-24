<?php
/**
 * Plugin Name: HTML to Elementor
 * Description: Convert HTML to native Elementor templates.
 * Version: 1.0.0
 * Author: html-to-elementor
 * Requires PHP: 7.4
 * Requires at least: 5.8
 * License: GPL-2.0-or-later
 * Text Domain: html-to-elementor
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'HTEL_VERSION', '1.0.0' );
define( 'HTEL_PLUGIN_FILE', __FILE__ );
define( 'HTEL_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'HTEL_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

require_once HTEL_PLUGIN_DIR . 'includes/class-plugin.php';
require_once HTEL_PLUGIN_DIR . 'includes/class-admin.php';
require_once HTEL_PLUGIN_DIR . 'includes/class-converter.php';

function htel_plugin() {
	return \HTEL\Plugin::instance();
}

htel_plugin();
