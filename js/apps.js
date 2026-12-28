// Shared behavior for apps hosted on the site (see APPS.md). Plain script, no dependencies.
// The theme class itself is set by the inline snippet in each app's <head> (no flash);
// this file wires up the controls (including dynamically mounted controls via delegation).
//
//   <input type="checkbox" data-theme-toggle>      dark-mode switch (HTML/Jekyll, 'darkMode' key)
//   <button class="switch" data-theme-toggle>      dark-mode button (React/JS, 'darkMode' key)
//   <button data-open-modal="info-dialog">         opens <dialog id="info-dialog"> (.app-modal or .app-sheet)
//   <button data-open-sheet="detail-sheet">        alias for data-open-modal
//   <button data-close-modal> / [data-close-sheet] closes the enclosing dialog
//   window.appToast('Link copied')                 shows the .toast element (created on demand)
//   window.appBindSwipe(el, { onLeft, onRight })   horizontal swipe helper for .review-deck stages

(function () {
	var root = document.documentElement;

	function syncToggle(el, on) {
		if (el.tagName === 'INPUT') {
			el.checked = on;
		} else {
			el.setAttribute('aria-pressed', on ? 'true' : 'false');
		}
	}

	function syncAllToggles(on) {
		document.querySelectorAll('[data-theme-toggle]').forEach(function (el) {
			syncToggle(el, on);
		});
	}

	function setDark(on) {
		var isDark = Boolean(on);
		root.classList.toggle('dark', isDark);
		try { localStorage.setItem('darkMode', isDark ? 'true' : 'false'); } catch (e) {}
		syncAllToggles(isDark);
		document.dispatchEvent(new CustomEvent('themechange', { detail: { dark: isDark } }));
	}

	function isOutsideDialog(dialog, event) {
		var r = dialog.getBoundingClientRect();
		return event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom;
	}

	// Opt in only when each tab controls a local, already mounted panel.
	function selectTab(tab) {
		var list = tab.closest('[data-app-tabs]');
		if (!list || tab.disabled || tab.getAttribute('aria-disabled') === 'true') return;
		var tabs = Array.from(list.querySelectorAll('[role="tab"]'));
		var panels = tabs.map(function (item) { return document.getElementById(item.getAttribute('aria-controls')); });
		if (panels.some(function (panel) { return !panel; })) return;
		tabs.forEach(function (item, index) {
			var current = item === tab;
			item.setAttribute('aria-selected', String(current));
			item.tabIndex = current ? 0 : -1;
			panels[index].hidden = !current;
		});
	}

	function moveTab(event) {
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		var tab = event.target.closest('[data-app-tabs] [role="tab"]');
		if (!tab) return;
		var list = tab.closest('[data-app-tabs]');
		var tabs = Array.from(list.querySelectorAll('[role="tab"]:not(:disabled):not([aria-disabled="true"]):not([hidden])'));
		var index = tabs.indexOf(tab);
		if (index < 0) return;
		switch (event.key) {
			case 'Home': index = 0; break;
			case 'End': index = tabs.length - 1; break;
			case 'ArrowLeft': index = (index + tabs.length - 1) % tabs.length; break;
			case 'ArrowRight': index = (index + 1) % tabs.length; break;
			default: return;
		}
		event.preventDefault();
		tabs[index].focus();
		selectTab(tabs[index]);
	}

	function bindSheetDrag() {
		var sheet = null;
		var startY = 0;
		var deltaY = 0;
		document.addEventListener('touchstart', function (event) {
			if (!event.touches || event.touches.length !== 1) return;
			var handle = event.target.closest('.app-sheet-handle');
			if (!handle) return;
			var dialog = handle.closest('dialog.app-sheet[open]');
			if (!dialog) return;
			sheet = dialog;
			startY = event.touches[0].clientY;
			deltaY = 0;
			sheet.style.transition = 'none';
		}, { passive: true });
		document.addEventListener('touchmove', function (event) {
			if (!sheet || !event.touches || event.touches.length !== 1) return;
			deltaY = Math.max(0, event.touches[0].clientY - startY);
			sheet.style.transform = 'translateY(' + deltaY + 'px)';
		}, { passive: true });
		function finishDrag() {
			if (!sheet) return;
			var target = sheet;
			var moved = deltaY;
			sheet = null;
			deltaY = 0;
			target.style.transition = '';
			target.style.transform = '';
			if (moved > 64) target.close();
		}
		document.addEventListener('touchend', finishDrag, { passive: true });
		document.addEventListener('touchcancel', finishDrag, { passive: true });
	}

	function ensureToast() {
		var el = document.querySelector('.toast');
		if (!el) {
			el = document.createElement('div');
			el.className = 'toast';
			el.setAttribute('role', 'status');
			el.setAttribute('aria-live', 'polite');
			if ('popover' in HTMLElement.prototype) el.setAttribute('popover', 'manual');
			document.body.appendChild(el);
		}
		return el;
	}

	function init() {
		ensureToast();
		bindSheetDrag();
		document.addEventListener('keydown', moveTab);
		document.addEventListener('click', function (event) {
			var tab = event.target.closest('[data-app-tabs] [role="tab"]');
			if (tab) selectTab(tab);
		});

		syncAllToggles(root.classList.contains('dark'));

		// Delegated listeners so dynamically mounted React/JS toggles work without re-init.
		document.addEventListener('change', function (event) {
			var el = event.target;
			if (el && el.tagName === 'INPUT' && el.hasAttribute('data-theme-toggle')) {
				setDark(el.checked);
			}
		});

		var backdropDownDialog = null;
		document.addEventListener('pointerdown', function (event) {
			if (event.target && event.target.matches && event.target.matches('dialog.app-modal[open], dialog.app-sheet[open]') && isOutsideDialog(event.target, event)) {
				backdropDownDialog = event.target;
			} else {
				backdropDownDialog = null;
			}
		});

		document.addEventListener('click', function (event) {
			var themeBtn = event.target.closest('button[data-theme-toggle]');
			if (themeBtn) {
				setDark(!root.classList.contains('dark'));
				return;
			}
			var opener = event.target.closest('[data-open-modal], [data-open-sheet]');
			if (opener) {
				var id = opener.getAttribute('data-open-modal') || opener.getAttribute('data-open-sheet');
				var dialog = id ? document.getElementById(id) : null;
				if (dialog && !dialog.open) dialog.showModal();
				return;
			}
			if (event.target.closest('[data-close-modal], [data-close-sheet]')) {
				var open = event.target.closest('dialog');
				if (open) open.close();
				return;
			}
			// Only close when both pointerdown and click landed outside the dialog box (true backdrop click).
			if (backdropDownDialog && event.target === backdropDownDialog && isOutsideDialog(backdropDownDialog, event)) {
				backdropDownDialog.close();
			}
			backdropDownDialog = null;
		});
	}

	var toastTimer;
	window.appToast = function (message) {
		var el = ensureToast();
		el.textContent = '';
		if (el.hasAttribute('popover') && typeof el.showPopover === 'function') {
			try {
				if (el.matches(':popover-open')) el.hidePopover();
				el.showPopover();
			} catch (e) {}
		}
		el.textContent = message;
		el.classList.add('is-visible');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () {
			el.classList.remove('is-visible');
			if (el.hasAttribute('popover') && typeof el.hidePopover === 'function') {
				setTimeout(function () {
					if (!el.classList.contains('is-visible')) {
						try { el.hidePopover(); } catch (e) {}
					}
				}, 220);
			}
		}, 2400);
	};

	// Lightweight horizontal swipe detector for .review-deck stages.
	// Ignores multi-touch gestures, vertical scrolls, and interactive/media controls. Returns unbind().
	window.appBindSwipe = function (el, opts) {
		if (!el || !opts) return function () {};
		var threshold = typeof opts.threshold === 'number' ? opts.threshold : 48;
		var startX = 0;
		var startY = 0;
		var touchId = null;
		var tracking = false;

		function isInteractive(target) {
			return Boolean(target && target.closest && target.closest('input, textarea, select, button, a, video, audio, [role="slider"], [contenteditable], [data-no-swipe]'));
		}

		function findTouch(list, id) {
			for (var i = 0; i < list.length; i++) {
				if (list[i].identifier === id) return list[i];
			}
			return null;
		}

		function onStart(e) {
			if (!e.touches || e.touches.length !== 1 || isInteractive(e.target)) {
				tracking = false;
				touchId = null;
				return;
			}
			startX = e.touches[0].clientX;
			startY = e.touches[0].clientY;
			touchId = e.touches[0].identifier;
			tracking = true;
		}

		function onEnd(e) {
			if (!tracking || !e.changedTouches) return;
			var t = findTouch(e.changedTouches, touchId);
			if (!t) return;
			tracking = false;
			touchId = null;
			var dx = t.clientX - startX;
			var dy = t.clientY - startY;
			if (Math.abs(dx) < threshold || Math.abs(dx) <= Math.abs(dy) * 1.2) return;
			if (dx < 0 && typeof opts.onLeft === 'function') opts.onLeft();
			else if (dx > 0 && typeof opts.onRight === 'function') opts.onRight();
		}

		function onCancel() {
			tracking = false;
			touchId = null;
		}

		el.addEventListener('touchstart', onStart, { passive: true });
		el.addEventListener('touchend', onEnd, { passive: true });
		el.addEventListener('touchcancel', onCancel, { passive: true });

		return function unbind() {
			el.removeEventListener('touchstart', onStart);
			el.removeEventListener('touchend', onEnd);
			el.removeEventListener('touchcancel', onCancel);
		};
	};

	window.appSetDark = setDark;
	window.appSyncThemeToggles = function () { syncAllToggles(root.classList.contains('dark')); };

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
	else init();
})();
