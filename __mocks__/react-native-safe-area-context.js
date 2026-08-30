const React = require('react');
const {View} = require('react-native');

function SafeAreaProvider({children}) {
  return React.createElement(React.Fragment, null, children);
}

function SafeAreaView({children, ...props}) {
  return React.createElement(View, props, children);
}

module.exports = {
  SafeAreaProvider,
  SafeAreaView,
};
