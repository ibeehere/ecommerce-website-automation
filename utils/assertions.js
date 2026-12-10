
const assert = require('node:assert/strict');

class Assertions {

    static verifyEqual(actual, expected, message = '') {
        assert.equal(actual, expected, message);
    }

    static verifyTrue(condition, message = '') {
        assert.ok(condition, message);
    }

    static verifyContains(actual, expected, message = '') {
        assert.ok(
            actual.includes(expected),
            message || `Expected "${actual}" to contain "${expected}"`
        );
    }

}

module.exports = Assertions;
