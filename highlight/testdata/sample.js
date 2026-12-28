#!/usr/bin/env node
const { a } = require('mod')
module.exports = class Foo extends Error { get type() { return this.x || undefined } } // é
