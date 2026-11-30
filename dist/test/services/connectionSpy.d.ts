import { RequestType, ServiceConnection } from "../../lib/core/serviceClient.js";
import { AuthenticateUserRequest } from "../../lib/models/index.js";
export type RecordedRequest = {
    endpoint: string;
    requestType: RequestType;
    message?: any;
};
/**
 * Connection double. It records what the service asks for instead of hitting
 * the api, so these checks pin the request contract without credentials or
 * network.
 */
export declare class ConnectionSpy implements ServiceConnection {
    readonly nbRequests: RecordedRequest[];
    response: any;
    nbRequest<T1, T2>(endpoint: string, requestType: RequestType, message?: T1, paged?: boolean): Promise<T2>;
    apRequest<T1, T2>(): Promise<T2>;
    nbFormDataRequest<T1, T2>(): Promise<T2>;
    authenticateUser(params: AuthenticateUserRequest): Promise<void>;
    updateSessionToken(sessionToken: string): any;
    subscribe<T>(): Promise<void>;
    unsubscribe<T>(): Promise<void>;
    connect(): Promise<void>;
    close(): Promise<void>;
}
