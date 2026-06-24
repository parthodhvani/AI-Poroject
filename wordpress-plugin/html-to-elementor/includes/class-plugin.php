<?php
namespace HTEL;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Core singleton: wires up dependencies and registers hooks.
 */
class Plugin {

	/** @var Plugin|null */
	private static $instance = null;

	/** @var Admin */
	public $admin;

	/** @var Converter */
	public $converter;

	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
		}
		return self::$instance;
	}

	private function __construct() {
		$this->load_dependencies();
		$this->register_hooks();
	}

	private function load_dependencies() {
		$this->admin     = new Admin();
		$this->converter = new Converter();
	}

	private function register_hooks() {
		$this->admin->register();
		$this->converter->register();
	}
}
