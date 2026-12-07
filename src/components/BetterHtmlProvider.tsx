import { createContext, memo, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
   useBooleanState,
   OmitProps,
   DeepPartialRecord,
   colorThemeControls,
   useTheme,
   Color,
   BetterCoreProvider,
   BetterCoreProviderConfig,
   BetterCoreConfig,
   useBetterCoreContext,
   Theme,
} from "react-better-core";
import { createGlobalStyle } from "styled-components";

import { appConfig } from "../constants/app";
import { theme } from "../constants/theme";
import { icons } from "../constants/icons";
import { assets } from "../constants/assets";

import { BetterHtmlConfig } from "../types/config";
import { Alert } from "../types/alert";
import { Language, LanguageData } from "../types/i18n";
import { BetterHtmlPlugin, PluginName } from "../types/plugin";

import { TabGroup, TabsComponentState } from "./Tabs";
import AlertsHolder from "./alerts/AlertsHolder";

const GlobalStyle = createGlobalStyle<{ theme: Theme; fontFamily: string; color: Color; backgroundColor: Color }>`
   html {
      background-color: ${(props) => props.backgroundColor};
   }

   body {
      font-family: ${(props) => props.fontFamily};
      color: ${(props) => props.color};
      background-color: ${(props) => props.backgroundColor};
   }

   * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
   }

   :root {
      ${(props) => Object.entries(props.theme.styles).map(([key, value]) => `--${key}: ${value}${typeof value === "number" ? "px" : ""};`)}
      ${(props) => Object.entries(props.theme.colors).map(([key, value]) => `--${key}: ${value};`)}
   }

   a {
      text-decoration: none;
      color: inherit;
   }

   .react-better-html-no-scrollbar::-webkit-scrollbar {
      display: none;
   }
`;

export type BetterHtmlInternalConfig = BetterHtmlConfig & {
   alerts: Alert[];
   setAlerts: React.Dispatch<React.SetStateAction<Alert[]>>;
   setLanguage: React.Dispatch<React.SetStateAction<Language>>;
   languages: Record<Language, LanguageData<object>>;
   setLanguages: React.Dispatch<React.SetStateAction<Record<Language, LanguageData<object>>>>;
   setSideMenuIsCollapsed: ReturnType<typeof useBooleanState>[1];
   setSideMenuIsOpenMobile: ReturnType<typeof useBooleanState>[1];
   openedModalDialogs: HTMLDialogElement[];
   setOpenedModalDialogs: React.Dispatch<React.SetStateAction<HTMLDialogElement[]>>;
   plugins: BetterHtmlPlugin[];
   componentsState: {
      tabs: TabsComponentState;
   };
};

const betterHtmlContext = createContext<BetterHtmlInternalConfig | undefined>(undefined);
export let externalBetterCoreContextValue: BetterCoreConfig | undefined;
export let externalBetterHtmlContextValue: BetterHtmlInternalConfig | undefined;

type RegisteredI18nConfig = {
   defaultLanguage: Language;
   languages: Record<Language, LanguageData<object>>;
};

let registeredI18nConfig: RegisteredI18nConfig | undefined;

export const resolveInitialLanguage = (config: RegisteredI18nConfig): Language => {
   const cachedLanguage = localStorage.getItem("language");

   return cachedLanguage && Object.keys(config.languages).includes(cachedLanguage)
      ? cachedLanguage
      : config.defaultLanguage;
};

export const registerI18nConfig = (config: RegisteredI18nConfig) => {
   registeredI18nConfig = config;
};

export const useBetterHtmlContext = (): BetterHtmlConfig & BetterCoreConfig => {
   const coreContext = useBetterCoreContext();
   const context = useContext(betterHtmlContext);

   if (context === undefined)
      throw new Error(
         "`useBetterHtmlContext()` must be used within a `<BetterHtmlProvider>`. Make sure to add one at the root of your component tree.",
      );

   const {
      alerts,
      setAlerts,
      setLanguage,
      languages,
      setLanguages,
      setSideMenuIsCollapsed,
      setSideMenuIsOpenMobile,
      openedModalDialogs,
      setOpenedModalDialogs,
      plugins,
      componentsState,
      ...rest
   } = context;

   return {
      ...coreContext,
      ...rest,
   };
};

export const useBetterHtmlContextInternal = (): BetterHtmlInternalConfig => {
   const context = useContext(betterHtmlContext);

   if (context === undefined)
      throw new Error(
         "`useBetterHtmlContextInternal()` must be used within a `<BetterHtmlProvider>`. Make sure to add one at the root of your component tree.",
      );

   return context;
};

export const useAlertControls = () => {
   const context = useContext(betterHtmlContext);

   if (context === undefined)
      throw new Error(
         "`useAlertControls()` must be used within a `<BetterHtmlProvider>`. Make sure to add one at the root of your component tree.",
      );

   const createAlert = useCallback((alert: OmitProps<Alert, "id">): Alert => {
      const readyAlert: Alert = {
         id: crypto.randomUUID(),
         ...alert,
      };
      context.setAlerts((oldValue) => [...oldValue, readyAlert]);

      return readyAlert;
   }, []);
   const removeAlert = useCallback((alertId: string) => {
      context.setAlerts((oldValue) => oldValue.filter((alert) => alert.id !== alertId));
   }, []);

   return {
      createAlert,
      removeAlert,
   };
};

export const usePlugin = <T extends object>(pluginName: PluginName): BetterHtmlPlugin<T> | undefined => {
   const context = useContext(betterHtmlContext);

   if (context === undefined) {
      throw new Error(
         "`usePlugin()` must be used within a `<BetterHtmlProvider>`. Make sure to add one at the root of your component tree.",
      );
   }

   return useMemo(
      () => context.plugins.find((plugin: BetterHtmlPlugin) => plugin.name === pluginName),
      [context.plugins, pluginName],
   ) as any;
};

type BetterHtmlProviderInternalContentProps = {
   children?: React.ReactNode;
};

function BetterHtmlProviderInternalContent({ children }: BetterHtmlProviderInternalContentProps) {
   const theme = useTheme();
   const alertsPlugin = usePlugin("alerts");

   return (
      <>
         <GlobalStyle
            theme={theme}
            fontFamily={theme.styles.fontFamily}
            color={theme.colors.textPrimary}
            backgroundColor={theme.colors.backgroundBase}
         />

         {children}

         {alertsPlugin && <AlertsHolder />}
      </>
   );
}

type BetterHtmlProviderInternalConfig = DeepPartialRecord<BetterHtmlConfig>;

type BetterProviderCommonProps = {
   plugins?: BetterHtmlPlugin[];
   children?: React.ReactNode;
};

type BetterHtmlProviderInternalProps = BetterProviderCommonProps & {
   config?: BetterHtmlProviderInternalConfig;
};

function BetterHtmlProviderInternal({ config, plugins, children }: BetterHtmlProviderInternalProps) {
   const betterCoreContext = useBetterCoreContext();

   const [alerts, setAlerts] = useState<Alert[]>([]);

   const [language, setLanguage] = useState<Language>(() =>
      registeredI18nConfig ? resolveInitialLanguage(registeredI18nConfig) : (localStorage.getItem("language") ?? ""),
   );
   const [languages, setLanguages] = useState<Record<Language, LanguageData<object>>>(
      () => registeredI18nConfig?.languages ?? {},
   );

   const [sideMenuIsCollapsed, setSideMenuIsCollapsed] = useBooleanState(config?.sideMenuIsCollapsed);
   const [sideMenuIsOpenMobile, setSideMenuIsOpenMobile] = useBooleanState();

   const [tabGroups, setTabGroups] = useState<TabGroup[]>([]);
   const [tabsWithDots, setTabsWithDots] = useState<string[]>([]);

   const [openedModalDialogs, setOpenedModalDialogs] = useState<HTMLDialogElement[]>([]);

   const readyConfig = useMemo<BetterHtmlInternalConfig>(
      () => ({
         app: {
            ...appConfig,
            ...config?.app,
         },
         alerts,
         setAlerts,
         language,
         setLanguage,
         languages,
         setLanguages,
         sideMenuIsCollapsed,
         setSideMenuIsCollapsed,
         sideMenuIsOpenMobile,
         setSideMenuIsOpenMobile,
         openedModalDialogs,
         setOpenedModalDialogs,
         components: {
            ...config?.components,
         },
         plugins: plugins ?? [],
         componentsState: {
            tabs: {
               tabGroups,
               setTabGroups,
               tabsWithDots,
               setTabsWithDots,
            },
         },
      }),
      [
         config,
         alerts,
         language,
         languages,
         sideMenuIsCollapsed,
         sideMenuIsOpenMobile,
         openedModalDialogs,
         plugins,
         tabGroups,
         tabsWithDots,
      ],
   );

   useEffect(() => {
      if (!plugins) return;

      plugins.forEach((plugin) => {
         plugin.initialize?.();
      });
   }, []);

   externalBetterCoreContextValue = betterCoreContext;
   externalBetterHtmlContextValue = readyConfig;

   return (
      <betterHtmlContext.Provider value={readyConfig}>
         <BetterHtmlProviderInternalContent>{children}</BetterHtmlProviderInternalContent>
      </betterHtmlContext.Provider>
   );
}

export type BetterHtmlProviderConfig = BetterCoreProviderConfig & BetterHtmlProviderInternalConfig;

type BetterHtmlProviderProps = BetterProviderCommonProps & {
   config?: BetterHtmlProviderConfig;
};

function BetterHtmlProvider({ config, ...props }: BetterHtmlProviderProps) {
   const coreConfig = useMemo<BetterCoreProviderConfig>(
      () => ({
         theme: {
            ...theme,
            ...config?.theme,
         },
         colorTheme: config?.colorTheme ?? (localStorage.getItem("theme") === "dark" ? "dark" : "light"),
         icons: {
            ...icons,
            ...config?.icons,
         },
         assets: {
            ...assets,
            ...config?.assets,
         },
         loaders: config?.loaders,
         devMode: config?.devMode,
      }),
      [config],
   );

   const htmlConfig = useMemo<BetterHtmlProviderInternalConfig>(
      () => ({
         app: config?.app,
         sideMenuIsCollapsed: config?.sideMenuIsCollapsed,
         sideMenuIsOpenMobile: config?.sideMenuIsOpenMobile,
         components: config?.components,
      }),
      [config],
   );

   useEffect(() => {
      const html = document.querySelector("html");

      if (!html) return;

      html.setAttribute("data-theme", localStorage.getItem("theme") === "dark" ? "dark" : "light");

      const observer = new MutationObserver((mutations) => {
         mutations.forEach((mutation) => {
            if (mutation.type === "attributes") {
               const newColorTheme = html.getAttribute("data-theme") === "dark" ? "dark" : "light";

               colorThemeControls.toggleTheme(newColorTheme);
               localStorage.setItem("theme", newColorTheme);
            }
         });
      });

      observer.observe(html, {
         attributes: true,
         attributeFilter: ["data-theme"],
      });

      return () => {
         observer.disconnect();
      };
   }, []);

   return (
      <BetterCoreProvider config={coreConfig}>
         <BetterHtmlProviderInternal config={htmlConfig} {...props} />
      </BetterCoreProvider>
   );
}

export default memo(BetterHtmlProvider);
