const React = require('react');
const {View} = require('react-native');

module.exports = {
  SvgXml: ({children, ...props}) => React.createElement(View, props, children),
};
