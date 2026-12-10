import { Fragment } from 'react';
import { splitLatinRuns } from '@/lib/splitLatinRuns';

/** Renders text with each Latin run isolated, so mixed Arabic/English lines keep their order. */
export function BidiText({ text }: { text: string }) {
  return (
    <>
      {splitLatinRuns(text).map((segment, index) =>
        segment.latin ? (
          <bdi key={index} dir="ltr">{segment.text}</bdi>
        ) : (
          <Fragment key={index}>{segment.text}</Fragment>
        ),
      )}
    </>
  );
}
