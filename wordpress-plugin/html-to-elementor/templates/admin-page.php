<?php if ( ! defined( 'ABSPATH' ) ) exit; ?>
<?php
$api_url = get_option( 'htel_api_url', HTEL_API_URL );
$api_key = get_option( 'htel_api_key', '' );
$is_configured = ! empty( $api_url ) && false === strpos( $api_url, 'YOUR-API-DOMAIN' );
?>

<div class="wrap htel-wrap">
    <div class="htel-header">
        <h1>⚡ HTML to Elementor</h1>
        <p>Convert any HTML into native Elementor templates instantly.</p>
    </div>

    <?php if ( ! $is_configured ) : ?>
    <div class="notice notice-warning">
        <p><strong>Setup required:</strong> Please enter your API URL in the Settings section below before converting.</p>
    </div>
    <?php endif; ?>

    <?php if ( ! did_action( 'elementor/loaded' ) ) : ?>
    <div class="notice notice-error">
        <p><strong>Elementor required:</strong> Please install and activate Elementor to use this plugin.</p>
    </div>
    <?php endif; ?>

    <div class="htel-card">
        <h2>Convert HTML</h2>

        <div class="htel-tabs">
            <button type="button" class="htel-tab htel-tab--active" data-tab="paste">Paste HTML</button>
            <button type="button" class="htel-tab" data-tab="upload">Upload File</button>
        </div>

        <div class="htel-panel htel-panel--active" data-panel="paste">
            <label class="htel-label" for="htel-html">Paste your HTML code</label>
            <textarea id="htel-html" class="htel-textarea" rows="14"
                placeholder="Paste HTML from ChatGPT, Claude, v0.dev, Lovable, or any source..."></textarea>
        </div>

        <div class="htel-panel" data-panel="upload">
            <label class="htel-label" for="htel-file">Upload an HTML file</label>
            <input id="htel-file" type="file" accept=".html,.htm" class="htel-file-input" />
            <p class="description">File will be read automatically when selected.</p>
        </div>

        <div class="htel-field">
            <label class="htel-label" for="htel-title">Template Title</label>
            <input id="htel-title" type="text" class="htel-input" value="Imported Page" placeholder="My Landing Page" />
        </div>

        <div class="htel-actions">
            <button id="htel-convert" type="button" class="button button-primary htel-btn-convert">
                ⚡ Convert to Elementor
            </button>
        </div>

        <div id="htel-progress" class="htel-progress" style="display:none;">
            <div class="htel-progress__track">
                <div class="htel-progress__fill"></div>
            </div>
            <p class="htel-progress__text">Converting your HTML to Elementor widgets...</p>
        </div>

        <div id="htel-result" style="display:none;"></div>
    </div>

    <div class="htel-card">
        <h2>⚙️ Settings</h2>
        <p class="description">Configure your conversion API connection below.</p>
        <form method="post" action="options.php">
            <?php settings_fields( 'htel_settings' ); ?>
            <table class="form-table">
                <tr>
                    <th>API URL</th>
                    <td>
                        <input type="url" name="htel_api_url"
                            value="<?php echo esc_attr( $api_url ); ?>"
                            class="regular-text"
                            placeholder="https://your-api.com" />
                        <p class="description">
                            The URL of your HTML to Elementor conversion server.
                        </p>
                    </td>
                </tr>
                <tr>
                    <th>API Key</th>
                    <td>
                        <input type="password" name="htel_api_key"
                            value="<?php echo esc_attr( $api_key ); ?>"
                            class="regular-text"
                            placeholder="Your API key (optional)" />
                        <p class="description">
                            Optional. Used to authenticate with your conversion API.
                        </p>
                    </td>
                </tr>
            </table>
            <?php submit_button( 'Save Settings' ); ?>
        </form>
    </div>
</div>
