import React from 'react';

export function SvgXml({
  xml,
  width,
  height,
}: {
  xml: string;
  width?: number | string;
  height?: number | string;
}) {
  return (
    <div
      aria-hidden
      style={{width, height}}
      dangerouslySetInnerHTML={{__html: xml}}
    />
  );
}
