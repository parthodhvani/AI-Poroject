/* global HTEL, jQuery */
(function ($) {
    'use strict';

    // UTF-8 safe base64 encode.
    function encodeHtml(str) {
        return btoa(unescape(encodeURIComponent(str)));
    }

    function escapeHtml(str) {
        return $('<div>').text(str == null ? '' : String(str)).html();
    }

    $(function () {
        var $tabs = $('.htel-tab');
        var $panels = $('.htel-panel');
        var $convert = $('#htel-convert');
        var $progress = $('#htel-progress');
        var $result = $('#htel-result');
        var $html = $('#htel-html');
        var $file = $('#htel-file');
        var $title = $('#htel-title');

        // 1. Tab switching.
        $tabs.on('click', function () {
            var tab = $(this).data('tab');
            $tabs.removeClass('htel-tab--active');
            $(this).addClass('htel-tab--active');
            $panels.removeClass('htel-panel--active');
            $panels.filter('[data-panel="' + tab + '"]').addClass('htel-panel--active');
        });

        // 2. File upload -> read into textarea.
        $file.on('change', function (e) {
            var file = e.target.files && e.target.files[0];
            if (!file) {
                return;
            }
            var reader = new FileReader();
            reader.onload = function (ev) {
                $html.val(ev.target.result);
                // Jump back to the paste tab so the user sees the content.
                $tabs.filter('[data-tab="paste"]').trigger('click');
            };
            reader.onerror = function () {
                showError('Could not read the selected file. Please try again.');
            };
            reader.readAsText(file, 'UTF-8');
        });

        function showError(message) {
            $result
                .show()
                .removeClass('htel-result--success')
                .addClass('htel-result--error')
                .html('<strong>Conversion failed.</strong><p>' + escapeHtml(message) + '</p>');
        }

        function showSuccess(data) {
            var count = data && data.element_count ? data.element_count : 0;
            var editUrl = data && data.edit_url ? data.edit_url : '#';
            var libUrl = data && data.library_url ? data.library_url : '#';
            $result
                .show()
                .removeClass('htel-result--error')
                .addClass('htel-result--success')
                .html(
                    '<strong>Success!</strong>' +
                    '<p>Created an Elementor template with ' + count + ' element' + (count === 1 ? '' : 's') + '.</p>' +
                    '<div class="htel-result__actions">' +
                    '<a class="button button-primary" target="_blank" rel="noopener" href="' + editUrl + '">Open in Elementor Editor</a>' +
                    '<a class="button" target="_blank" rel="noopener" href="' + libUrl + '">View Template Library</a>' +
                    '</div>'
                );
        }

        // 5. Friendly messages for common transport failures.
        function describeFailure(jqXHR, textStatus) {
            if (textStatus === 'timeout') {
                return 'The request timed out. Large or complex pages can take longer — please try again.';
            }
            if (jqXHR && jqXHR.status === 0) {
                return 'Network error: could not reach WordPress or the conversion API. Check your connection and the API URL.';
            }
            if (jqXHR) {
                switch (jqXHR.status) {
                    case 401:
                    case 403:
                        return 'Access denied (HTTP ' + jqXHR.status + '). Check your API key in Settings.';
                    case 429:
                        return 'Rate limit reached (HTTP 429). Please wait a minute and try again.';
                    case 502:
                        return 'The conversion server returned a bad gateway (HTTP 502). It may be starting up — try again shortly.';
                    case 504:
                        return 'The conversion server timed out (HTTP 504). Try again or simplify the HTML.';
                }
            }
            return 'Unexpected error contacting the conversion API. Please try again.';
        }

        // 4. Convert.
        $convert.on('click', function () {
            var html = $html.val();
            if (!html || !html.trim()) {
                alert('Please paste or upload some HTML first.');
                return;
            }

            $result.hide().empty();
            $progress.show();
            $convert.prop('disabled', true);

            $.ajax({
                url: HTEL.ajaxUrl,
                method: 'POST',
                dataType: 'json',
                timeout: 130000,
                data: {
                    action: 'htel_convert',
                    nonce: HTEL.nonce,
                    html_b64: encodeHtml(html),
                    title: $title.val() || 'Imported Page'
                }
            })
                .done(function (response) {
                    if (response && response.success) {
                        showSuccess(response.data);
                    } else {
                        showError((response && response.data && response.data.message) || 'Conversion failed.');
                    }
                })
                .fail(function (jqXHR, textStatus) {
                    showError(describeFailure(jqXHR, textStatus));
                })
                .always(function () {
                    $progress.hide();
                    $convert.prop('disabled', false);
                });
        });
    });
})(jQuery);
