import { useEffect, useRef, useState } from "react";

/**
 * Detect Safari (WebKit excluding Chromium-based browsers such as Brave/Chrome/Edge).
 * Safari does not support VP9 alpha transparency in WebM, rendering alpha areas black.
 * It natively supports hardware-accelerated HEVC-with-alpha in .mov containers.
 */
function detectSafari() {
    if (typeof navigator === "undefined") {
        return false;
    }
    const ua = navigator.userAgent;
    const isSafariEngine = /Safari/i.test(ua);
    const isChromiumOrOther = /Chrome|Chromium|CriOS|FxiOS|EdgiOS|Edg|OPR|Brave|Android/i.test(ua);
    return isSafariEngine && !isChromiumOrOther;
}

const IS_SAFARI = detectSafari();

export default function NitroVideo({
    webmSrc,
    movSrc,
    className = "",
    priority = false,
}) {
    const videoRef = useRef(null);
    const [shouldLoad, setShouldLoad] = useState(priority);
    const selectedSrc = IS_SAFARI && movSrc ? movSrc : webmSrc;
    const selectedType =
        IS_SAFARI && movSrc ? 'video/mp4; codecs="hvc1"' : "video/webm";

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        if (typeof IntersectionObserver === "undefined") {
            setShouldLoad(true);
            video.play?.().catch(() => {});
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];
                if (!entry) return;

                if (entry.isIntersecting) {
                    setShouldLoad(true);
                    video.play?.().catch(() => {});
                } else {
                    video.pause?.();
                }
            },
            {
                rootMargin: priority ? "0px" : "250px 0px",
                threshold: 0.01,
            }
        );

        observer.observe(video);
        return () => observer.disconnect();
    }, [priority]);

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !shouldLoad) return;

        // Trigger load once lazy src is attached, then attempt playback safely.
        if (priority || video.readyState === 0) {
            video.play?.().catch(() => {});
        }
    }, [shouldLoad, selectedSrc, priority]);

    return (
        <video
            ref={videoRef}
            className={className}
            src={shouldLoad ? selectedSrc : undefined}
            autoPlay={shouldLoad}
            muted
            loop
            playsInline
            preload={priority ? "auto" : shouldLoad ? "metadata" : "none"}
            data-media-format={selectedType}
            aria-hidden="true"
        />
    );
}
