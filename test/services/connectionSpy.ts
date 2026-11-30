import { RequestType, ServiceConnection } from "../../lib/core/serviceClient";
import { AuthenticateUserRequest } from "../../lib/models";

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
export class ConnectionSpy implements ServiceConnection {
  readonly nbRequests: RecordedRequest[] = [];
  response: any = {};

  nbRequest<T1, T2>(
    endpoint: string,
    requestType: RequestType,
    message?: T1,
    paged?: boolean
  ): Promise<T2> {
    this.nbRequests.push({ endpoint, requestType, message });
    return Promise.resolve(this.response as T2);
  }

  apRequest<T1, T2>(): Promise<T2> {
    throw new Error("not expected in this suite");
  }

  nbFormDataRequest<T1, T2>(): Promise<T2> {
    throw new Error("not expected in this suite");
  }

  authenticateUser(params: AuthenticateUserRequest): Promise<void> {
    throw new Error("not expected in this suite");
  }

  updateSessionToken(sessionToken: string): any {
    throw new Error("not expected in this suite");
  }

  subscribe<T>(): Promise<void> {
    throw new Error("not expected in this suite");
  }

  unsubscribe<T>(): Promise<void> {
    throw new Error("not expected in this suite");
  }

  connect(): Promise<void> {
    return Promise.resolve();
  }

  close(): Promise<void> {
    return Promise.resolve();
  }
}
