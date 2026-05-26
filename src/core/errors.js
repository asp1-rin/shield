export class UserFacingError extends Error {
    constructor(message) {
        super(message);
        this.name = 'UserFacingError';
    }
}
export class PermissionError extends UserFacingError {
    constructor(message = 'You do not have permission to use this command.') {
        super(message);
        this.name = 'PermissionError';
    }
}
export class ConfigError extends UserFacingError {
    constructor(message) {
        super(message);
        this.name = 'ConfigError';
    }
}
