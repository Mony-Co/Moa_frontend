const React = require('react');
const {View} = require('react-native');

const MockIcon = props => React.createElement(View, props);

module.exports = new Proxy(
  {__esModule: true},
  {
    get(target, property) {
      if (property === '__esModule') {
        return true;
      }
      return MockIcon;
    },
  },
);
