import { notFound } from 'next/navigation';

/** Unknown Arabic addresses get the 404 page inside the Arabic document. */
export default function UnmatchedArabicPath(): never {
  notFound();
}
