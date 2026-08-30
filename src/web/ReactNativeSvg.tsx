import React from 'react';

export default function Svg({
  children,
  ...props
}: React.SVGProps<SVGSVGElement>) {
  return <svg {...props}>{children}</svg>;
}

export function Polyline(props: React.SVGProps<SVGPolylineElement>) {
  return <polyline {...props} />;
}

export function Circle(props: React.SVGProps<SVGCircleElement>) {
  return <circle {...props} />;
}

export function Line(props: React.SVGProps<SVGLineElement>) {
  return <line {...props} />;
}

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
