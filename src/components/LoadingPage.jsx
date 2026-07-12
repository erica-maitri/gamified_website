import "./LoadingPage.css";
import ffDefault from "../assets/ff.webp";
import upDefault from "../assets/up.webm";
import { useEffect, useRef } from "react";

export default function LoadingPage({ 
  onComplete, 
  posterUrl = ffDefault, 
  videoUrl = upDefault 
}) {
  const loaderRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const loader = loaderRef.current;
    const loaderVideo = videoRef.current;
    const canvas = canvasRef.current;
    if (!canvas || !loader) return;
    
    const ctx = canvas.getContext("2d");

    // Lock body scrolling while loader is active to prevent global style pollution
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    let particleAnimationId;
    let particles = [];
    let videoCompleted = false;
    let pageLoaded = false;
    let simulatedLoadComplete = false;
    let simulatedTimeoutId = null;
    let completeTimeoutId = null;

    // Set up particle canvas dimensions
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Particle definition
    class Ember {
      constructor() {
        this.reset();
        this.y = Math.random() * canvas.height; // Distribute initially across screen
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + Math.random() * 80;
        this.size = Math.random() * 2.2 + 0.6;
        this.speedY = -(Math.random() * 1.4 + 0.6); // Rise speed: 0.6 to 2.0 pixels per frame
        this.speedX = (Math.random() - 0.5) * 0.5; // Horizontal drift
        this.opacity = Math.random() * 0.6 + 0.3; // Initial opacity: 0.3 to 0.9
        this.fadeRate = Math.random() * 0.0008 + 0.0003; // Slower fade rate to allow rising to full height
        this.angle = Math.random() * Math.PI * 2;
        this.wobbleSpeed = Math.random() * 0.02 + 0.01;
      }

      update() {
        this.y += this.speedY;
        this.x += this.speedX + Math.sin(this.angle) * 0.2;
        this.angle += this.wobbleSpeed;
        this.opacity -= this.fadeRate;

        if (this.opacity <= 0 || this.y < -10) {
          this.reset();
        }
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 175, 55, ${this.opacity})`;
        ctx.shadowBlur = this.size * 3;
        ctx.shadowColor = "rgba(212, 175, 55, 0.6)";
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow for performance
      }
    }

    // Initialize particle array
    const maxParticles = window.innerWidth < 768 ? 40 : 80;
    for (let i = 0; i < maxParticles; i++) {
      particles.push(new Ember());
    }

    // Animation Loop
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      particleAnimationId = requestAnimationFrame(animate);
    }
    animate();

    let isClickActionBound = false;

    function checkTransition() {
      if (videoCompleted) {
        // 1. Fade out the video element so the static poster image (ff.webp) is revealed.
        if (loaderVideo) {
          loaderVideo.classList.add("video-hidden");
        }

        // 2. Fade in the loading spinner overlay, canvas particles, and hologram on top of the static image.
        if (loader) {
          loader.classList.add("overlay-visible");
        }

        // Start the simulated loading timer (4 seconds) once overlays are shown
        if (!simulatedTimeoutId) {
          console.log("Starting 4-second simulated load timer...");
          simulatedTimeoutId = setTimeout(() => {
            simulatedLoadComplete = true;
            checkTransition();
          }, 4000);
        }

        // If both actual load and simulated delay are complete, trigger the loaded state
        if (pageLoaded && simulatedLoadComplete) {
          triggerLoadedState();
        }
      }
    }

    function triggerLoadedState() {
      if (loader) {
        loader.classList.add("loader-loaded");
      }

      // Bind the click-to-enter event handler (once)
      if (!isClickActionBound) {
        isClickActionBound = true;
        loader.style.cursor = "pointer";
        loader.addEventListener("click", completeLoading, { once: true });
      }
    }

    const handleVideoError = (e) => {
      console.warn("Video failed to load. Displaying fallback poster.", e);
      videoCompleted = true;
      checkTransition();
    };

    const handleVideoTimeUpdate = () => {
      if (loaderVideo && loaderVideo.duration && loaderVideo.currentTime >= loaderVideo.duration - 0.2) {
        if (!videoCompleted) {
          console.log("Video has played through completely once.");
          videoCompleted = true;
          checkTransition();
          if (loaderVideo) {
            loaderVideo.removeEventListener("timeupdate", handleVideoTimeUpdate);
          }
        }
      }
    };

    const handleVideoEnded = () => {
      if (!videoCompleted) {
        console.log("Video ended.");
        videoCompleted = true;
        checkTransition();
      }
    };

    const handleWindowLoad = () => {
      pageLoaded = true;
      console.log("Page loaded. Ready for click-to-enter interaction.");
      checkTransition();
    };

    // Try to explicitly trigger video play (to bypass potential browser blocks)
    if (loaderVideo) {
      loaderVideo.muted = true; // Explicitly set muted property in JS to bypass React autoplay detection quirks
      const playPromise = loaderVideo.play();

      if (playPromise !== undefined) {
        playPromise
          .catch((error) => {
            console.warn("Autoplay was blocked or failed, fallback active: ", error);
            // Autoplay blocked: immediately resolve video playback requirement so user can click to enter
            videoCompleted = true;
            checkTransition();
          });
      }

      loaderVideo.addEventListener("error", handleVideoError);
      loaderVideo.addEventListener("timeupdate", handleVideoTimeUpdate);
      loaderVideo.addEventListener("ended", handleVideoEnded);
    } else {
      // No video element exists, mark complete
      videoCompleted = true;
      checkTransition();
    }

    // Monitor Page Loading state
    if (document.readyState === "complete") {
      pageLoaded = true;
      console.log("Page already loaded (cached). Ready for click-to-enter interaction.");
      checkTransition();
    } else {
      window.addEventListener("load", handleWindowLoad);
    }

    // Safety Timeout: Fail-safe transition after 6 seconds max if video fails to play/load
    const safetyTimeoutId = setTimeout(() => {
      if (!videoCompleted) {
        console.log("Safety timeout reached. Bypassing video play check.");
        videoCompleted = true;
        checkTransition();
      }
    }, 6000);

    function completeLoading() {
      console.log("Fading out loader...");
      if (loader) {
        loader.classList.add("loader-hidden");
      }

      completeTimeoutId = setTimeout(() => {
        if (onComplete) {
          onComplete();
        }
      }, 850);
    }

    // React useEffect cleanup
    return () => {
      cancelAnimationFrame(particleAnimationId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("load", handleWindowLoad);
      clearTimeout(safetyTimeoutId);
      if (simulatedTimeoutId) clearTimeout(simulatedTimeoutId);
      if (completeTimeoutId) clearTimeout(completeTimeoutId);
      
      document.body.style.overflow = originalBodyOverflow; // Safely restore scrollbar
      document.documentElement.style.overflow = originalHtmlOverflow;
      
      if (loaderVideo) {
        loaderVideo.removeEventListener("error", handleVideoError);
        loaderVideo.removeEventListener("timeupdate", handleVideoTimeUpdate);
        loaderVideo.removeEventListener("ended", handleVideoEnded);
      }
      if (loader) {
        loader.removeEventListener("click", completeLoading);
      }
    };
  }, [onComplete]);

  return (
    <div ref={loaderRef} id="loader" className="loader-container">
      <canvas ref={canvasRef} id="loader-canvas"></canvas>

      <video
        ref={videoRef}
        id="loader-video"
        autoPlay
        muted
        playsInline
        preload="auto"
        poster={posterUrl}
      >
        <source src={videoUrl} type="video/webm" />
        Your browser does not support the video tag.
      </video>

      <div id="hologram-container" className="hologram-container">
        <div className="hologram-cone"></div>

        <div className="hologram-badge">
          <svg className="hologram-svg" viewBox="0 0 300 120">
            <defs>
              <filter id="hologram-glow">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <g transform="translate(32.5, 0)">
              <path
                className="hologram-outline"
                d="M 20,20 L 60,20 L 75,35 L 75,65 L 60,80 L 20,80 Z M 38,35 L 52,35 L 59,42 L 59,58 L 52,65 L 38,65 Z"
                fill="none"
                strokeWidth="2"
              />

              <path
                className="hologram-outline"
                d="M 90,20 L 145,20 L 145,35 L 108,35 L 108,44 L 145,44 L 145,80 L 90,80 L 90,65 L 127,65 L 127,56 L 90,56 Z"
                fill="none"
                strokeWidth="2"
              />

              <path
                className="hologram-outline"
                d="M 160,20 L 215,20 L 215,35 L 178,35 L 178,65 L 215,65 L 215,80 L 160,80 Z"
                fill="none"
                strokeWidth="2"
              />
            </g>

            <text
              x="150"
              y="108"
              textAnchor="middle"
              fontFamily="'Silkscreen', monospace"
              fontSize="7.5"
              fill="#ffffff"
              letterSpacing="1.5"
              fontWeight="normal"
              opacity="0.9"
            >
              DEVELOPER STUDENTS CLUB
            </text>
          </svg>
        </div>
      </div>

      <div className="loader-overlay-content">
        <div className="loader-interaction-wrapper">
          <div className="mystery-loader">
            <svg className="magic-circle" viewBox="0 0 100 100">
              <g className="outer-ring">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  stroke="#423719"
                  strokeWidth="2.5"
                  fill="none"
                  strokeDasharray="4, 6"
                  opacity="0.6"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#423719"
                  strokeWidth="2"
                  fill="none"
                  strokeDasharray="1, 8"
                  opacity="0.8"
                />
              </g>

              <g className="inner-ring">
                <polygon
                  points="50,15 80,68 20,68"
                  stroke="#423719"
                  strokeWidth="2"
                  fill="none"
                  opacity="0.5"
                />
                <polygon
                  points="50,85 80,32 20,32"
                  stroke="#423719"
                  strokeWidth="2"
                  fill="none"
                  opacity="0.5"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="28"
                  stroke="#423719"
                  strokeWidth="2.5"
                  fill="none"
                  strokeDasharray="8, 4"
                  opacity="0.7"
                />
              </g>

              <circle className="core-node" cx="50" cy="50" r="5" fill="#d4af37" />
            </svg>
          </div>
          <div className="loader-status-text">Unfold the Realm</div>
        </div>
      </div>
    </div>
  );
}
