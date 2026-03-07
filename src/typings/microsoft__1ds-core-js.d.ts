declare module '@microsoft/1ds-core-js' {
	export interface IExtendedConfiguration {
		instrumentationKey?: string;
		endpointUrl?: string;
		loggingLevelTelemetry?: number;
		loggingLevelConsole?: number;
		disableCookiesUsage?: boolean;
		disableDbgExt?: boolean;
		disableInstrumentationKeyValidation?: boolean;
		channels?: any[][];
		extensionConfig?: { [key: string]: any };
	}
	export interface ITelemetryItem {
		name: string;
		baseData?: { name: string; properties?: any; measurements?: any };
		[key: string]: any;
	}
	export interface IExtendedTelemetryItem extends ITelemetryItem {}
	export interface ITelemetryUnloadState {}
	export class AppInsightsCore {
		pluginVersionString: string;
		initialize(config: IExtendedConfiguration, plugins: any[]): void;
		track(item: ITelemetryItem | IExtendedTelemetryItem): void;
		unload(isAsync: boolean, unloadComplete: (unloadState: ITelemetryUnloadState) => void): void;
		addTelemetryInitializer(handler: (envelope: any) => void): void;
	}
}
