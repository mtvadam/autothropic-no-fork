declare module '@microsoft/1ds-post-js' {
	export interface IChannelConfiguration {
		alwaysUseXhrOverride?: boolean;
		ignoreMc1Ms0CookieProcessing?: boolean;
		httpXHROverride?: IXHROverride;
	}
	export interface IXHROverride {
		sendPOST(payload: any, oncomplete: (status: number, headers: { [key: string]: string }, result?: string) => void, sync?: boolean): void;
	}
	export class PostChannel {
		identifier: string;
	}
}
