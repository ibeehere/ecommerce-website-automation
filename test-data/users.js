
const users = {
    validUser: {
        username: 'standard_user',
        password: 'secret_sauce',
        expectedResult: 'success'
    },

    invalidUser: {
        username: 'invalid_user',
        password: 'secret_sauce',
        expectedResult: 'failure'
    },

    wrongPasswordUser: {
        username: 'standard_user',
        password: 'wrong_password',
        expectedResult: 'failure'
    },

    problemUser: {
        username: 'problem_user',
        password: 'secret_sauce',
        expectedResult: 'success'
    },

    performanceUser: {
        username: 'performance_glitch_user',
        password: 'secret_sauce',
        expectedResult: 'success'
    }
};

module.exports = users;
