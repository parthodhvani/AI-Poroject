/* global HTEL, jQuery */
(function ($) {
	'use strict';

	$(function () {
		var $tabs = $('.htel-tab');
		var $panels = $('.htel-panel');
		var $convert = $('#htel-convert');
		var $progress = $('#htel-progress');
		var $result = $('#htel-result');
		var $html = $('#htel-html');
		var $file = $('#htel-file');
		var $title = $('#htel-title');

		// Tab switching.
		$tabs.on('click', function () {
			var tab = $(this).data('tab');
			$tabs.removeClass('htel-tab--active');
			$(this).addClass('htel-tab--active');
			$panels.removeClass('htel-panel--active');
			$panels.filter('[data-panel="' + tab + '"]').addClass('htel-panel--active');
		});

		// Read uploaded HTML file into the textarea.
		$file.on('change', function (e) {
			var file = e.target.files && e.target.files[0];
			if (!file) {
				return;
			}
			var reader = new FileReader();
			reader.onload = function (ev) {
				$html.val(ev.target.result);
			};
			reader.readAsText(file);
		});

		function encodeHtml(html) {
			return btoa(unescape(encodeURIComponent(html)));
		}

		function showError(message) {
			$result
				.attr('hidden', false)
				.removeClass('htel-result--success')
				.addClass('htel-result--error')
				.html('<strong>Error:</strong> ' + $('<div>').text(message).html());
		}

		function showSuccess(data) {
			var count = data.element_count ? data.element_count + ' elements' : 'Done';
			$result
				.attr('hidden', false)
				.removeClass('htel-result--error')
				.addClass('htel-result--success')
				.html(
					'<p>Converted ' + count + '.</p>' +
					'<a class="button button-primary" target="_blank" href="' +
					data.edit_url + '">Open in Elementor</a>'
				);
		}

		$convert.on('click', function () {
			var html = $html.val();
			if (!html || !html.trim()) {
				showError('Please paste or upload some HTML first.');
				return;
			}

			$result.attr('hidden', true).empty();
			$progress.attr('hidden', false);
			$convert.prop('disabled', true);

			$.ajax({
				url: HTEL.ajaxUrl,
				method: 'POST',
				dataType: 'json',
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
				.fail(function () {
					showError('Network error while contacting the conversion API.');
				})
				.always(function () {
					$progress.attr('hidden', true);
					$convert.prop('disabled', false);
				});
		});
	});
})(jQuery);
