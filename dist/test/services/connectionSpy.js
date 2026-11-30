/**
 * Connection double. It records what the service asks for instead of hitting
 * the api, so these checks pin the request contract without credentials or
 * network.
 */
export class ConnectionSpy {
    constructor() {
        this.nbRequests = [];
        this.response = {};
    }
    nbRequest(endpoint, requestType, message, paged) {
        this.nbRequests.push({ endpoint, requestType, message });
        return Promise.resolve(this.response);
    }
    apRequest() {
        throw new Error("not expected in this suite");
    }
    nbFormDataRequest() {
        throw new Error("not expected in this suite");
    }
    authenticateUser(params) {
        throw new Error("not expected in this suite");
    }
    updateSessionToken(sessionToken) {
        throw new Error("not expected in this suite");
    }
    subscribe() {
        throw new Error("not expected in this suite");
    }
    unsubscribe() {
        throw new Error("not expected in this suite");
    }
    connect() {
        return Promise.resolve();
    }
    close() {
        return Promise.resolve();
    }
}
