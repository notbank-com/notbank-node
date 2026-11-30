import { NbResponse } from "./nbResponse.js";
import { StandardResponse as StandardApResponse } from "./standardResponse.js";
export declare class NotbankError extends Error {
    code: number;
    /** Text code sent by the Notbank API, e.g. "required_token". */
    nbCode?: string;
    /** HTTP status of the Notbank API response that failed. */
    httpStatus?: number;
    constructor(message: string, code: number, nbCode?: string, httpStatus?: number);
    static Factory: {
        new (): {};
        createFromApResponse(standardResponse: StandardApResponse): NotbankError;
        createFromNbResponse(standardResponse: NbResponse, httpStatus: number): NotbankError;
    };
}
