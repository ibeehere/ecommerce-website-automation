
class ErrorHandler {

    static logError(error, context = '') {
        console.error('========== TEST ERROR ==========');

        console.error('Context:', context);

        console.error('Error Message:', error.message);

        console.error('================================');
    }

}

module.exports = ErrorHandler;
