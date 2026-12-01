import {
   forwardRef,
   memo,
   useCallback,
   useEffect,
   useImperativeHandle,
   useLayoutEffect,
   useMemo,
   useRef,
   useState,
} from "react";
import { AnyOtherString, Color, IconName, useTheme } from "react-better-core";

import { ComponentMarginProps, ComponentPropWithRef } from "../types/components";

import { useUrlQuery } from "../utils/hooks";
import { filterHover } from "../utils/variableFunctions";

import Div from "./Div";
import Text from "./Text";
import Icon from "./Icon";
import { useBetterHtmlContextInternal, usePlugin } from "./BetterHtmlProvider";

const tabBottomLineWidth = 2;
const tabDotSize = 6;
const defaultTabName = "tab";

export type Tab = {
   id: string;
   hidden?: boolean;
   label?: string;
   icon?: IconName | AnyOtherString;
   /** Overrides the `iconPosition` prop of the Tabs component. @default Tabs `iconPosition` prop */
   iconPosition?: "left" | "right";
   /** @default Same as text color */
   iconColor?: string;
   /** @default 16 */
   iconSize?: number;
   /** Overrides the `tabWidth` prop of the Tabs component. `"100%"` makes the tab share the available horizontal space equally with the other `"100%"` tabs. @default Tabs `tabWidth` prop */
   width?: React.CSSProperties["width"];
};

export type TabGroup = {
   name: string;
   selectedTab: Tab["id"];
};

export type TabsComponentState = {
   tabGroups: TabGroup[];
   setTabGroups: React.Dispatch<React.SetStateAction<TabGroup[]>>;
   tabsWithDots: Tab["id"][];
   setTabsWithDots: React.Dispatch<React.SetStateAction<Tab["id"][]>>;
};

export type TabsProps = {
   tabs: Tab[];
   name?: string;
   accentColor?: Color;
   style?: "default" | "borderRadiusTop" | "box" | "bubble";
   /** @default "horizontal" */
   direction?: "horizontal" | "vertical";
   /** @default "left" */
   verticalLinePosition?: "left" | "right";
   gap?: number;
   borderRadius?: React.CSSProperties["borderRadius"];
   noBottomLine?: boolean;
   /** @default true */
   keepUrlHistory?: boolean;
   rightElement?: React.ReactNode;
   /** Applied to all tabs. A tab's own `iconPosition` takes priority. @default "left" */
   iconPosition?: Tab["iconPosition"];
   /** Applied to all tabs. A tab's own `width` takes priority. `"100%"` makes the tabs share the available horizontal space equally (with horizontal scroll if they don't fit). @default "fit-content" */
   tabWidth?: Tab["width"];
   /** @default "flex-end" for horizontal and "stretch" for vertical direction */
   alignTabs?: React.CSSProperties["alignItems"];
   onChange?: (tab: Tab["id"]) => void;
   children?: React.ReactNode;
} & ComponentMarginProps;

export type TabsRef = {
   selectedTab: Tab["id"];
   selectTab: (tabId: Tab["id"]) => void;
};

type TabsComponent = {
   (props: ComponentPropWithRef<TabsRef, TabsProps>): React.ReactElement;
   content: (props: TabsContentProps) => React.ReactElement;
};

const TabsComponent: TabsComponent = forwardRef(function Tabs(
   {
      tabs,
      name,
      accentColor,
      style = "default",
      direction = "horizontal",
      verticalLinePosition = "left",
      gap,
      borderRadius,
      noBottomLine,
      keepUrlHistory = true,
      rightElement,
      iconPosition = "left",
      tabWidth,
      alignTabs,
      onChange,
      children,
      ...props
   }: TabsProps,
   ref: React.ForwardedRef<TabsRef>,
) {
   const reactRouterDomPlugin = usePlugin("react-router-dom");

   const theme = useTheme();
   const urlQuery = reactRouterDomPlugin ? useUrlQuery() : undefined;
   const { language, componentsState } = useBetterHtmlContextInternal();

   const firstRenderPassedRef = useRef<boolean>(false);
   const tabsRef = useRef<Record<Tab["id"], HTMLDivElement | null>>({});

   const isVertical = direction === "vertical";
   const isLineOnLeft = isVertical && verticalLinePosition === "left";
   const isLineOnRight = isVertical && verticalLinePosition === "right";
   const tabsGap = gap ?? (style === "box" || style === "bubble" ? theme.styles.gap / 2 : 0);

   const readyTabs = useMemo(() => tabs.filter((tab) => !tab.hidden), [tabs]);
   const hasFullWidthTabs = useMemo(
      () => !isVertical && readyTabs.some((tab) => (tab.width ?? tabWidth) === "100%"),
      [isVertical, readyTabs, tabWidth],
   );

   const [selectedTabId, setSelectedTabId] = useState<Tab["id"]>(() => {
      const selectedTabId = readyTabs[0];

      if (!selectedTabId) return "";

      if (urlQuery) {
         const tabQueryValue = urlQuery.getQuery(name ?? defaultTabName);

         if (!tabQueryValue) return selectedTabId.id;

         const queryTab = readyTabs.find((tab) => tab.id === tabQueryValue);
         if (queryTab) return queryTab.id;
      }

      return selectedTabId.id;
   });
   const [rerenderState, setRerenderState] = useState<number>(0);
   const [indicatorSize, setIndicatorSize] = useState<number>(0);
   const [indicatorOffset, setIndicatorOffset] = useState<number>(0);

   const onClickTab = useCallback(
      (tabId: Tab["id"]) => {
         setSelectedTabId(tabId);
         onChange?.(tabId);

         if (urlQuery) {
            urlQuery.setQuery(
               {
                  [name ?? defaultTabName]: tabId,
               },
               keepUrlHistory,
            );
         }
      },
      [onChange, name, urlQuery, keepUrlHistory],
   );

   useEffect(() => {
      const timeout = setTimeout(() => {
         setRerenderState(Math.random());
         firstRenderPassedRef.current = true;
      }, 0.01 * 1000);

      return () => {
         clearTimeout(timeout);
      };
   }, [language]);
   useEffect(() => {
      if (readyTabs.length === 0 || readyTabs.some((tab) => tab.id === selectedTabId)) return;

      onClickTab(readyTabs[0].id);
   }, [readyTabs, selectedTabId, onClickTab]);
   useEffect(() => {
      componentsState.tabs.setTabGroups((oldValue) => {
         const thisTabGroup = oldValue.find((item) => item.name === (name ?? defaultTabName));

         if (thisTabGroup) {
            return oldValue.map((item) =>
               item.name === (name ?? defaultTabName)
                  ? {
                       ...item,
                       selectedTab: selectedTabId,
                    }
                  : item,
            );
         } else {
            return [
               ...oldValue,
               {
                  name: name ?? defaultTabName,
                  selectedTab: selectedTabId,
               },
            ];
         }
      });
   }, [selectedTabId, name]);
   useEffect(() => {
      tabsRef.current[selectedTabId]?.scrollIntoView({
         behavior: firstRenderPassedRef.current ? "smooth" : undefined,
         block: "nearest",
      });
   }, [selectedTabId]);
   useEffect(() => {
      return () => {
         componentsState.tabs.setTabGroups((oldValue) =>
            oldValue.filter((item) => item.name !== (name ?? defaultTabName)),
         );
      };
   }, []);
   useEffect(() => {
      onChange?.(selectedTabId);
   }, []);

   useLayoutEffect(() => {
      let offset = 0;
      let size = 0;

      for (const tab of readyTabs) {
         const tabRect = tabsRef.current[tab.id]?.getBoundingClientRect();
         const currentTabSize = (isVertical ? tabRect?.height : tabRect?.width) ?? 0;

         if (tab.id === selectedTabId) {
            size = currentTabSize;
            break;
         }

         offset += currentTabSize + tabsGap;
      }

      setIndicatorSize(size);
      setIndicatorOffset(offset);
   }, [rerenderState, selectedTabId, readyTabs, tabsGap, isVertical]);

   useEffect(() => {
      if (typeof ResizeObserver === "undefined") return;

      const observer = new ResizeObserver(() => {
         setRerenderState(Math.random());
      });

      for (const tab of readyTabs) {
         const tabElement = tabsRef.current[tab.id];
         if (tabElement) observer.observe(tabElement);
      }

      return () => {
         observer.disconnect();
      };
   }, [readyTabs]);

   useImperativeHandle(ref, (): TabsRef => {
      return {
         selectedTab: selectedTabId,
         selectTab: onClickTab,
      };
   }, [selectedTabId, onClickTab]);

   const readyBorderRadius = borderRadius ?? (style === "bubble" ? theme.styles.borderRadius : undefined);
   const indicatorTransition = firstRenderPassedRef.current ? theme.styles.transition : "none";

   return (
      <Div.row width="100%" gap={theme.styles.space} invertFlexDirection={!isVertical} {...props}>
         <Div.row
            width={isVertical ? "fit-content" : "100%"}
            alignItems={alignTabs ?? (isVertical ? "stretch" : "flex-end")}
            flexShrink={isVertical ? 0 : undefined}
            gap={theme.styles.space}
            userSelect="none"
            invertFlexDirection={isVertical}
         >
            <Div
               position="relative"
               className="react-better-html-no-scrollbar"
               flex={hasFullWidthTabs ? 1 : undefined}
               minWidth={hasFullWidthTabs ? 0 : undefined}
               overflowY="auto"
            >
               <Div.row
                  position="relative"
                  width={isVertical ? undefined : "fit-content"}
                  minWidth={hasFullWidthTabs ? "100%" : undefined}
                  gap={tabsGap}
                  zIndex={2}
                  invertFlexDirection={isVertical}
               >
                  {readyTabs.map((tab) => {
                     const selected = tab.id === selectedTabId;
                     const textColor = !selected
                        ? theme.colors.textSecondary
                        : style === "box" || style === "bubble"
                          ? theme.colors.base
                          : theme.colors.textPrimary;
                     const tabIconPosition = tab.iconPosition ?? iconPosition;
                     const iconSize = tab.iconSize ?? 16;
                     const readyTabWidth = tab.width ?? tabWidth;
                     const isFullWidth = !isVertical && readyTabWidth === "100%";

                     const iconComponent = tab.icon ? (
                        <Div.row height={iconSize} alignItems="center" justifyContent="center">
                           <Icon
                              name={tab.icon}
                              color={tab.iconColor ?? textColor}
                              size={iconSize}
                              transition={theme.styles.transition}
                           />
                        </Div.row>
                     ) : undefined;

                     return (
                        <Div
                           className={`react-better-html-tabs-tab${selected ? " react-better-html-tabs-tab-selected" : ""}`}
                           position="relative"
                           flex={isFullWidth ? "1 1 0" : undefined}
                           width={
                              isFullWidth ? undefined : isVertical ? readyTabWidth : (readyTabWidth ?? "fit-content")
                           }
                           minWidth={isFullWidth ? "max-content" : undefined}
                           flexShrink={isFullWidth ? undefined : 0}
                           backgroundColor={
                              style === "bubble"
                                 ? theme.colors.textPrimary + "00"
                                 : style === "box"
                                   ? selected
                                      ? (accentColor ?? theme.colors.primary)
                                      : theme.colors.backgroundContent
                                   : theme.colors.backgroundBase
                           }
                           backgroundColorHover={style === "bubble" ? theme.colors.textPrimary + "20" : undefined}
                           borderRadius={readyBorderRadius ?? (style === "box" ? theme.styles.borderRadius : undefined)}
                           borderTopLeftRadius={
                              style === "borderRadiusTop" && !isLineOnLeft ? theme.styles.borderRadius : undefined
                           }
                           borderTopRightRadius={
                              style === "borderRadiusTop" && !isLineOnRight ? theme.styles.borderRadius : undefined
                           }
                           borderBottomLeftRadius={
                              style === "borderRadiusTop" && isLineOnRight ? theme.styles.borderRadius : undefined
                           }
                           borderBottomRightRadius={
                              style === "borderRadiusTop" && isLineOnLeft ? theme.styles.borderRadius : undefined
                           }
                           border={
                              style === "box"
                                 ? `${theme.styles.borderWidth}px solid ${selected ? "transparent" : theme.colors.border}`
                                 : undefined
                           }
                           borderColorHover={style === "box" ? (accentColor ?? theme.colors.primary) : undefined}
                           filterHover={style !== "box" ? filterHover().z1 : undefined}
                           paddingInline={theme.styles.space}
                           paddingBlock={theme.styles.gap}
                           value={tab.id}
                           cursor="pointer"
                           isTabAccessed
                           onClickWithValue={onClickTab}
                           ref={(ref) => {
                              if (ref) tabsRef.current[tab.id] = ref;
                              else delete tabsRef.current[tab.id];
                           }}
                           key={tab.id}
                        >
                           {componentsState.tabs.tabsWithDots.includes(tab.id) && (
                              <Div
                                 position="absolute"
                                 top={(theme.styles.space - tabDotSize) / 2}
                                 right={(theme.styles.space - tabDotSize) / 2}
                                 width={tabDotSize}
                                 height={tabDotSize}
                                 backgroundColor={
                                    style === "box" && selected ? theme.colors.base : theme.colors.primary
                                 }
                                 borderRadius={999}
                                 transition={theme.styles.transition}
                              />
                           )}

                           <Div.row
                              alignItems="center"
                              justifyContent={isVertical ? "flex-start" : "center"}
                              gap={theme.styles.gap}
                           >
                              {tabIconPosition === "left" && iconComponent}

                              <Text
                                 fontWeight={700}
                                 color={textColor}
                                 transition={theme.styles.transition}
                                 whiteSpace="nowrap"
                              >
                                 {tab.label ?? tab.id}
                              </Text>

                              {tabIconPosition === "right" && iconComponent}
                           </Div.row>
                        </Div>
                     );
                  })}
               </Div.row>

               {style !== "box" &&
                  !noBottomLine &&
                  (style === "bubble" ? (
                     <Div
                        position="absolute"
                        width={isVertical ? "100%" : indicatorSize}
                        height={isVertical ? indicatorSize : "100%"}
                        top={isVertical ? indicatorOffset : undefined}
                        bottom={isVertical ? undefined : 0}
                        left={isVertical ? 0 : indicatorOffset}
                        backgroundColor={accentColor ?? theme.colors.primary}
                        borderRadius={readyBorderRadius}
                        transition={indicatorTransition}
                        zIndex={1}
                     />
                  ) : (
                     <Div
                        position="absolute"
                        width={isVertical ? tabBottomLineWidth : indicatorSize}
                        height={isVertical ? indicatorSize : tabBottomLineWidth}
                        top={isVertical ? indicatorOffset : undefined}
                        right={isLineOnRight ? 0 : undefined}
                        bottom={isVertical ? undefined : 0}
                        left={isVertical ? (isLineOnLeft ? 0 : undefined) : indicatorOffset}
                        backgroundColor={accentColor ?? theme.colors.primary}
                        transition={indicatorTransition}
                        zIndex={2}
                     />
                  ))}
            </Div>

            {rightElement && <Div marginLeft={isVertical ? undefined : "auto"}>{rightElement}</Div>}
         </Div.row>

         {children && (
            <Div width={isVertical ? undefined : "100%"} flex={isVertical ? 1 : undefined} minWidth={0}>
               {children}
            </Div>
         )}
      </Div.row>
   );
}) as any;

type TabsContentProps = {
   tabId: Tab["id"];
   tabWithDot?: boolean;
   tabsGroupName?: string;
   isInitialTab?: boolean;
   children?: React.ReactNode;
};

TabsComponent.content = function Content({ tabId, tabWithDot, tabsGroupName, isInitialTab, children }) {
   const { componentsState } = useBetterHtmlContextInternal();

   const thisTabGroupData = useMemo<TabGroup | undefined>(
      () => componentsState.tabs.tabGroups.find((item) => item.name === (tabsGroupName ?? defaultTabName)),
      [componentsState.tabs, tabsGroupName],
   );

   useEffect(() => {
      if (tabWithDot) {
         componentsState.tabs.setTabsWithDots?.((oldValue) =>
            oldValue.includes(tabId) ? oldValue : [...oldValue, tabId],
         );
      } else {
         componentsState.tabs.setTabsWithDots?.((oldValue) =>
            oldValue.includes(tabId) ? oldValue.filter((tab) => tab !== tabId) : oldValue,
         );
      }
   }, [tabWithDot]);

   return (thisTabGroupData ? thisTabGroupData.selectedTab === tabId : isInitialTab) ? (
      <Div width="100%">{children}</Div>
   ) : undefined;
} as TabsComponent["content"];

const Tabs = memo(TabsComponent) as any as typeof TabsComponent & {
   content: typeof TabsComponent.content;
};

Tabs.content = TabsComponent.content;

export default Tabs;
