const RAILS_PER_SLIDE = 2;

/** Groups rails into the slides the home page rotates through, two rails at a time. */
export function groupIntoSlides<T>(rails: T[], perSlide: number = RAILS_PER_SLIDE): T[][] {
  const slides: T[][] = [];
  for (let start = 0; start < rails.length; start += perSlide) {
    slides.push(rails.slice(start, start + perSlide));
  }
  return slides;
}
