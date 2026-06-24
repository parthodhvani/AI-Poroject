<?php
namespace HTEL;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** @var string $api_url */
?>
<div class="wrap htel-wrap">
	<h1 class="htel-title"><?php esc_html_e( 'HTML to Elementor', 'html-to-elementor' ); ?></h1>
	<p class="htel-subtitle"><?php esc_html_e( 'Convert any HTML into a native Elementor template.', 'html-to-elementor' ); ?></p>

	<div class="htel-card">
		<div class="htel-tabs">
			<button type="button" class="htel-tab htel-tab--active" data-tab="paste">
				<?php esc_html_e( 'Paste HTML', 'html-to-elementor' ); ?>
			</button>
			<button type="button" class="htel-tab" data-tab="upload">
				<?php esc_html_e( 'Upload File', 'html-to-elementor' ); ?>
			</button>
		</div>

		<div class="htel-panel htel-panel--active" data-panel="paste">
			<label class="htel-label" for="htel-html"><?php esc_html_e( 'HTML source', 'html-to-elementor' ); ?></label>
			<textarea id="htel-html" class="htel-textarea" rows="12" placeholder="<!DOCTYPE html> ..."></textarea>
		</div>

		<div class="htel-panel" data-panel="upload">
			<label class="htel-label" for="htel-file"><?php esc_html_e( 'Choose a .html or .zip file', 'html-to-elementor' ); ?></label>
			<input id="htel-file" class="htel-file" type="file" accept=".html,.zip" />
		</div>

		<div class="htel-field">
			<label class="htel-label" for="htel-title"><?php esc_html_e( 'Template title', 'html-to-elementor' ); ?></label>
			<input id="htel-title" class="htel-input" type="text" value="Imported Page" />
		</div>

		<div class="htel-actions">
			<button id="htel-convert" type="button" class="button button-primary htel-convert">
				<?php esc_html_e( 'Convert to Elementor', 'html-to-elementor' ); ?>
			</button>
		</div>

		<div id="htel-progress" class="htel-progress" hidden>
			<div class="htel-progress__bar"></div>
			<span class="htel-progress__label"><?php esc_html_e( 'Converting…', 'html-to-elementor' ); ?></span>
		</div>

		<div id="htel-result" class="htel-result" hidden></div>
	</div>

	<form method="post" action="options.php" class="htel-settings">
		<?php settings_fields( 'htel_settings' ); ?>
		<label class="htel-label" for="htel_api_url"><?php esc_html_e( 'Conversion API URL', 'html-to-elementor' ); ?></label>
		<input
			id="htel_api_url"
			class="htel-input"
			type="url"
			name="<?php echo esc_attr( Admin::OPTION_KEY ); ?>"
			value="<?php echo esc_attr( $api_url ); ?>"
		/>
		<?php submit_button( __( 'Save settings', 'html-to-elementor' ) ); ?>
	</form>
</div>
