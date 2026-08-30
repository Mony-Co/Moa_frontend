const React = require('react');
const {View} = require('react-native');

const Svg = ({children, ...props}) => React.createElement(View, props, children);
const Polyline = ({children, ...props}) =>
  React.createElement(View, props, children);
const Circle = ({children, ...props}) => React.createElement(View, props, children);
const Line = ({children, ...props}) => React.createElement(View, props, children);

module.exports = {
  __esModule: true,
  default: Svg,
  Circle,
  Line,
  Polyline,
  SvgXml: ({children, ...props}) => React.createElement(View, props, children),
};
