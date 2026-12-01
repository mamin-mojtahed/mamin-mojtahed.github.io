const PAGE_CONFIG = {
	home: {
		title: "Amin Mojtahed",
		documentTitle: "Amin's Webpage",
		tabLabel: "Homepage"
	},
	portfolio: {
		title: "Portfolio",
		documentTitle: "Amin's Webpage | Portfolio",
		tabLabel: "Portfolio"
	},
	expertise: {
		title: "Expertise",
		documentTitle: "Amin's Webpage | Expertise",
		tabLabel: "Expertise"
	},
	network: {
		title: "Network",
		documentTitle: "Amin's Webpage | Network",
		tabLabel: "Network"
	},
};

const TAB_ORDER = ["home", "portfolio", "expertise", "network"];

function hoverHandler() {
	const emotElem = document.getElementById("emoticon");
	if (!emotElem) throw new Error("Element not found");
	emotElem.classList.add("revealed");
}

function leaveHandler() {
	const emotElem = document.getElementById("emoticon");
	if (!emotElem) throw new Error("Element not found");
	emotElem.classList.remove("revealed");
}

function setupProjectMediaAutoScroll() {
	const projectMedias = document.querySelectorAll("main#page-section .project-media");
	if (!projectMedias.length) return;

	const positionClasses = ["project-thumb-top", "project-thumb-middle", "project-thumb-bottom"];

	const applyOrder = (thumbs, startIndex = 0) => {
		thumbs.forEach((thumb, index) => {
			positionClasses.forEach((positionClass) => thumb.classList.remove(positionClass));
			thumb.classList.add(positionClasses[(index + startIndex) % positionClasses.length]);
		});
	};

	projectMedias.forEach((projectMedia) => {
		const thumbs = [...projectMedia.querySelectorAll(".project-thumb")];
		if (thumbs.length < 3) return;

		let rotation = 0;
		let intervalId = null;

		const start = () => {
			if (intervalId) return;
			projectMedia.dataset.autoscroll = "running";
			intervalId = window.setInterval(() => {
				rotation = (rotation - 1 + thumbs.length) % thumbs.length;
				applyOrder(thumbs, rotation);
				projectMedia.dispatchEvent(new Event("projectlayoutchange"));
			}, 2200);
		};

		const stop = () => {
			if (intervalId) {
				window.clearInterval(intervalId);
				intervalId = null;
			}
			projectMedia.dataset.autoscroll = "paused";
		};

		applyOrder(thumbs, rotation);
		start();
		projectMedia.addEventListener("projectrotate", (event) => {
			rotation = (rotation + event.detail.step + thumbs.length) % thumbs.length;
			applyOrder(thumbs, rotation);
			projectMedia.dispatchEvent(new Event("projectlayoutchange"));
		});
		projectMedia.addEventListener("projectpause", stop);
		projectMedia.addEventListener("projectresume", start);

		projectMedia.addEventListener("pointerenter", stop);
		projectMedia.addEventListener("pointerleave", start);
		projectMedia.addEventListener("focusin", stop);
		projectMedia.addEventListener("focusout", (event) => {
			if (!projectMedia.contains(event.relatedTarget)) start();
		});
	});
}

function setupProjectImageViewer() {
	const projects = [...document.querySelectorAll("main#page-section .project")];
	if (!projects.length) return;

	const overlay = document.createElement("div");
	overlay.className = "project-lightbox";
	overlay.setAttribute("role", "dialog");
	overlay.setAttribute("aria-modal", "true");
	overlay.setAttribute("aria-label", "Expanded project image");
	overlay.setAttribute("tabindex", "-1");
	overlay.innerHTML = `
		<button class="lightbox-control lightbox-text-toggle" type="button" aria-label="Hide media text" aria-pressed="false" aria-controls="lightbox-caption lightbox-photo-caption">
			<i class="fa-solid fa-eye-slash" aria-hidden="true"></i>
		</button>
		<button class="lightbox-control lightbox-close" type="button" aria-label="Close expanded image">
			<i class="fa-solid fa-compress" aria-hidden="true"></i>
		</button>
		<button class="lightbox-control lightbox-previous" type="button" aria-label="Previous project image">
			<i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
		</button>
		<img class="lightbox-image" alt="">
		<video class="lightbox-video" autoplay muted loop playsinline hidden></video>
		<div class="lightbox-caption" id="lightbox-caption" aria-live="polite">
			<strong class="lightbox-title"></strong>
			<span class="lightbox-counter"></span>
		</div>
		<p class="lightbox-photo-caption" id="lightbox-photo-caption" hidden></p>
		<button class="lightbox-control lightbox-next" type="button" aria-label="Next project image">
			<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
		</button>
	`;
	document.body.append(overlay);

	const lightboxImage = overlay.querySelector(".lightbox-image");
	const lightboxVideo = overlay.querySelector(".lightbox-video");
	const lightboxCaption = overlay.querySelector(".lightbox-caption");
	const lightboxPhotoCaption = overlay.querySelector(".lightbox-photo-caption");
	const lightboxTitle = overlay.querySelector(".lightbox-title");
	const lightboxCounter = overlay.querySelector(".lightbox-counter");
	const textToggleButton = overlay.querySelector(".lightbox-text-toggle");
	const textToggleIcon = textToggleButton.querySelector("i");
	const closeButton = overlay.querySelector(".lightbox-close");
	const previousButton = overlay.querySelector(".lightbox-previous");
	const nextButton = overlay.querySelector(".lightbox-next");
	let activeProject = null;
	let activeIndex = 0;
	let lastFocusedElement = null;
	let textHidden = false;

	const fitLightboxMedia = () => {
		const media = lightboxVideo.hidden ? lightboxImage : lightboxVideo;
		const mediaWidth = media === lightboxVideo ? lightboxVideo.videoWidth : lightboxImage.naturalWidth;
		if (!mediaWidth) return;
		const availableWidth = Math.max(1, window.innerWidth - (textHidden ? 0 : 32));
		const topInset = textHidden ? 0 : lightboxCaption.offsetHeight + 40;
		const photoCaptionLineHeight = Number.parseFloat(getComputedStyle(lightboxPhotoCaption).lineHeight) || 24;
		const photoCaptionHeight = Math.max(lightboxPhotoCaption.offsetHeight, photoCaptionLineHeight);
		const bottomInset = textHidden ? 0 : photoCaptionHeight + 40;
		const availableHeight = Math.max(1, window.innerHeight - topInset - bottomInset);
		const thumbnailRatio = 16 / 9;
		const scale = Math.min(
			availableWidth / mediaWidth,
			availableHeight / (mediaWidth / thumbnailRatio)
		);
		media.style.width = `${mediaWidth * scale}px`;
		media.style.height = `${(mediaWidth / thumbnailRatio) * scale}px`;
		const mediaCenter = window.innerHeight / 2;
		media.style.top = `${mediaCenter}px`;
		previousButton.style.top = `${mediaCenter}px`;
		nextButton.style.top = `${mediaCenter}px`;
	};
	lightboxImage.addEventListener("load", fitLightboxMedia);
	lightboxVideo.addEventListener("loadedmetadata", fitLightboxMedia);
	window.addEventListener("resize", fitLightboxMedia);

	const getImages = () => [...activeProject.querySelectorAll(".project-thumb")];

	const copyThumbnailPresentation = (image) => {
		const styles = getComputedStyle(image);
		const media = image instanceof HTMLVideoElement ? lightboxVideo : lightboxImage;
		media.style.backgroundColor = styles.backgroundColor;
		media.style.objectFit = styles.objectFit;
		media.style.objectPosition = styles.objectPosition;
		media.style.borderRadius = styles.borderRadius;
		media.style.filter = styles.filter;
		media.style.opacity = styles.opacity;
	};

	const showImage = (index) => {
		const images = getImages();
		if (!images.length) return;
		activeIndex = (index + images.length) % images.length;
		const image = images[activeIndex];
		const isVideo = image instanceof HTMLVideoElement;
		lightboxImage.hidden = isVideo;
		lightboxVideo.hidden = !isVideo;
		if (isVideo) {
			lightboxVideo.src = image.currentSrc || image.querySelector("source")?.src || "";
			lightboxVideo.load();
			lightboxVideo.play().catch(() => {});
		} else {
			lightboxVideo.pause();
			lightboxVideo.removeAttribute("src");
			lightboxImage.src = image.currentSrc || image.src;
			lightboxImage.alt = image.alt;
		}
		copyThumbnailPresentation(image);
		lightboxTitle.textContent = activeProject.querySelector(".project-copy .title")?.textContent || "";
		lightboxCounter.textContent = `(${activeIndex + 1}/${images.length})`;
		lightboxPhotoCaption.textContent = image.dataset.caption || "";
		lightboxPhotoCaption.hidden = !lightboxPhotoCaption.textContent;
		fitLightboxMedia();
		previousButton.hidden = images.length < 2;
		nextButton.hidden = images.length < 2;
	};

	const showProject = (step) => {
		const currentProjectIndex = projects.indexOf(activeProject);
		if (currentProjectIndex < 0) return;
		const nextProjectIndex = (currentProjectIndex + step + projects.length) % projects.length;
		activeProject = projects[nextProjectIndex];
		const images = getImages();
		const topImageIndex = images.findIndex((image) => image.classList.contains("project-thumb-top"));
		showImage(topImageIndex >= 0 ? topImageIndex : 0);
	};

	const close = () => {
		overlay.classList.remove("is-open");
		document.body.classList.remove("lightbox-open");
		lastFocusedElement?.focus();
		activeProject = null;
	};

	const open = (project, image) => {
		activeProject = project;
		lastFocusedElement = document.activeElement;
		showImage(getImages().indexOf(image));
		overlay.classList.add("is-open");
		document.body.classList.add("lightbox-open");
		overlay.focus({ preventScroll: true });
	};

	projects.forEach((project) => {
		const media = project.querySelector(".project-media");
		const images = [...project.querySelectorAll(".project-thumb")];
		if (!media || !images.length) return;

		const controls = document.createElement("div");
		controls.className = "project-controls";
		controls.innerHTML = `
			<button class="project-control project-previous" type="button" aria-label="Previous project image">
				<i class="fa-solid fa-chevron-left" aria-hidden="true"></i>
			</button>
			<button class="project-control project-expand" type="button" aria-label="Expand project image">
				<i class="fa-solid fa-expand" aria-hidden="true"></i>
			</button>
			<button class="project-control project-next" type="button" aria-label="Next project image">
				<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
			</button>
		`;
		project.prepend(controls);
		const updateThumbnailSpread = () => {
			if (!window.matchMedia("(max-width: 760px)").matches) {
				media.style.removeProperty("--thumb-horizontal-shift");
				media.style.removeProperty("height");
				media.style.removeProperty("aspect-ratio");
				return;
			}
			const mediaWidth = media.getBoundingClientRect().width;
			const thumbnailWidth = images[0].getBoundingClientRect().width;
			const verticalShift = Math.min(16, Math.max(8.8, window.innerWidth * 0.03));
			const edgeBasedShift = (mediaWidth - thumbnailWidth) / 2;
			const horizontalShift = Math.max(32, Math.min(128, edgeBasedShift));
			images.forEach((image) => image.style.setProperty("transition", "none"));
			media.style.setProperty("--thumb-horizontal-shift", `${horizontalShift}px`);
			media.style.setProperty("height", `${thumbnailWidth * 9 / 16 + verticalShift * 4}px`);
			media.style.setProperty("aspect-ratio", "auto");
			void media.offsetWidth;
			images.forEach((image) => image.style.removeProperty("transition"));
		};
		updateThumbnailSpread();
		window.addEventListener("resize", updateThumbnailSpread);
		controls.addEventListener("pointerenter", () => media.dispatchEvent(new Event("projectpause")));
		controls.addEventListener("pointerleave", () => media.dispatchEvent(new Event("projectresume")));
		controls.addEventListener("focusin", () => media.dispatchEvent(new Event("projectpause")));
		controls.addEventListener("focusout", (event) => {
			if (!controls.contains(event.relatedTarget)) media.dispatchEvent(new Event("projectresume"));
		});

		const expandButton = controls.querySelector(".project-expand");
		const previousProjectButton = controls.querySelector(".project-previous");
		const nextProjectButton = controls.querySelector(".project-next");
		const rotate = (step) => media.dispatchEvent(new CustomEvent("projectrotate", { detail: { step } }));

		expandButton.addEventListener("click", () => open(project, images.find((image) => image.classList.contains("project-thumb-top")) || images[0]));
		previousProjectButton.addEventListener("click", () => rotate(1));
		nextProjectButton.addEventListener("click", () => rotate(-1));
		images.forEach((image) => image.addEventListener("click", () => open(project, image)));
	});

	closeButton.addEventListener("click", close);
	textToggleButton.addEventListener("click", () => {
		textHidden = overlay.classList.toggle("text-hidden");
		textToggleButton.setAttribute("aria-pressed", String(textHidden));
		textToggleButton.setAttribute("aria-label", textHidden ? "Show media text" : "Hide media text");
		textToggleIcon.classList.toggle("fa-eye", textHidden);
		textToggleIcon.classList.toggle("fa-eye-slash", !textHidden);
		lightboxCaption.setAttribute("aria-hidden", String(textHidden));
		lightboxPhotoCaption.setAttribute("aria-hidden", String(textHidden));
		fitLightboxMedia();
	});
	previousButton.addEventListener("click", () => showImage(activeIndex - 1));
	nextButton.addEventListener("click", () => showImage(activeIndex + 1));
	overlay.addEventListener("click", (event) => {
		if (event.target === overlay) close();
	});
	document.addEventListener("keydown", (event) => {
		if (!overlay.classList.contains("is-open")) return;
		if (event.key === "Escape") close();
		if (event.key === "ArrowLeft") showImage(activeIndex - 1);
		if (event.key === "ArrowRight") showImage(activeIndex + 1);
		if (event.key === "ArrowUp") showProject(-1);
		if (event.key === "ArrowDown") showProject(1);
		if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) event.preventDefault();
	});
}

function getCurrentPage() {
	return document.body.dataset.page || "home";
}

function renderTabs(currentPage) {
	const tabsRoot = document.getElementById("tabs");
	if (!tabsRoot) throw new Error("Tabs container not found");

	tabsRoot.innerHTML = `
		<div class="tabs-grid">
			${TAB_ORDER.map((pageKey, index) => {
				const config = PAGE_CONFIG[pageKey];
				const isActive = pageKey === currentPage;
				return `
					<a
						class="bookmark${isActive ? " active" : ""}"
						href="${pageKey === "home" ? '/' : `/${pageKey}/`}"
						data-index="${index}"
						data-page="${pageKey}"
						style="--bookmark-index:${index};"
					>
						<span>${config.tabLabel}</span>
					</a>
				`;
			}).join("")}
		</div>
	`;

	const bookmarks = [...tabsRoot.querySelectorAll(".bookmark")];
	const supportsHover = window.matchMedia("(hover: hover)").matches;

	const clearHoverState = () => {
		tabsRoot.classList.remove("has-hover");
		bookmarks.forEach((bookmark) => {
			bookmark.classList.remove("is-hovered", "is-before", "is-after");
		});
	};

	const applyHoverState = (hoveredIndex) => {
		tabsRoot.classList.add("has-hover");
		bookmarks.forEach((bookmark, index) => {
			bookmark.classList.toggle("is-hovered", index === hoveredIndex);
			bookmark.classList.toggle("is-before", index < hoveredIndex);
			bookmark.classList.toggle("is-after", index > hoveredIndex);
		});
	};

	bookmarks.forEach((bookmark) => {
		const hoveredIndex = Number(bookmark.dataset.index);
		bookmark.addEventListener("mouseenter", () => applyHoverState(hoveredIndex));
		bookmark.addEventListener("focus", () => applyHoverState(hoveredIndex));
		bookmark.addEventListener("click", () => {
			if (supportsHover) {
				sessionStorage.setItem("clicked-bookmark-page", bookmark.dataset.page);
			} else {
				sessionStorage.removeItem("clicked-bookmark-page");
			}
		});
	});

	const clickedPage = sessionStorage.getItem("clicked-bookmark-page");
	sessionStorage.removeItem("clicked-bookmark-page");
	if (supportsHover && clickedPage === currentPage) {
		const clickedBookmark = bookmarks.find((bookmark) => bookmark.dataset.page === clickedPage);
		if (clickedBookmark) applyHoverState(Number(clickedBookmark.dataset.index));
	}

	tabsRoot.addEventListener("mouseleave", clearHoverState);
	window.addEventListener("scroll", clearHoverState, { passive: true });
	tabsRoot.addEventListener("focusout", (event) => {
		if (!tabsRoot.contains(event.relatedTarget)) clearHoverState();
	});
}

function renderSection(currentPage) {
	const config = PAGE_CONFIG[currentPage] || PAGE_CONFIG.home;
	const titleElement = document.getElementById("title");
	const sectionElement = document.getElementById("page-section");
	const footerElement = document.getElementById("page-footer");

	if (!titleElement || !sectionElement || !footerElement) {
		throw new Error("Page template is missing required elements");
	}

	if (document.body.dataset.preserveTitle !== "true") {
		titleElement.textContent = config.title;
		document.title = config.documentTitle;
	}
}

document.querySelectorAll("header *").forEach((elem) => {
	elem.addEventListener("mouseenter", hoverHandler);
});
document.querySelector("img#banner")?.addEventListener("mouseleave", leaveHandler);

const currentPage = getCurrentPage();
renderTabs(currentPage);
renderSection(currentPage);
setupProjectMediaAutoScroll();
setupProjectImageViewer();
