/**
 * Runs before React.
 * - A returning visitor (or anyone with reduced motion) gets
 *   <html data-intro="skip">, which hides the loader at once.
 * - A first visit records when the intro started. The bars sweep away in pure
 *   CSS from the first paint (no waiting for JavaScript), and when the last
 *   bar finishes the script sets data-intro="skip" to remove the loader.
 *   `introDelay()` reads the start time to wait only for what is left.
 *
 * Kept in a plain module (no "use client") so the server layout can inline it.
 */
export const INTRO_SCRIPT = `try{var d=document.documentElement;if(sessionStorage.getItem("intro")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="skip"}else{sessionStorage.setItem("intro","1");d.dataset.introStart=String(performance.now());d.addEventListener("animationend",function(e){var t=e.target;if(e.animationName==="intro-lift"&&t&&t.hasAttribute&&t.hasAttribute("data-last"))d.dataset.intro="skip"});setTimeout(function(){d.dataset.intro="skip"},4000)}}catch(e){}`;
