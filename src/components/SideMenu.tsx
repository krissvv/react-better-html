import { createContext, memo, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Location } from "react-router-dom";
import {
   AnyOtherString,
   AssetName,
   calculateColorContrast,
   IconName,
   lightenColor,
   useBetterCoreContext,
   useBooleanState,
   useTheme,
} from "react-better-core";

import { defaultSideBarWidth, defaultSideMenuWidth } from "../constants/app";

import { useMediaQuery } from "../utils/hooks";
import { filterHover } from "../utils/variableFunctions";

import Div from "./Div";
import Icon from "./Icon";
import Button from "./Button";
import Text from "./Text";
import Image from "./Image";
import PageHolder, { PageHolderProps } from "./PageHolder";
import Loader from "./Loader";
import Tooltip from "./Tooltip";
import Divider from "./Divider";
import { useBetterHtmlContextInternal } from "./BetterHtmlProvider";

const tabDotSize = 6;

type SideMenuActiveItem = {
   href: string;
   length: number;
};

type SideMenuContext = {
   activeItem: SideMenuActiveItem | undefined;
   setActiveItem: React.Dispatch<React.SetStateAction<SideMenuActiveItem | undefined>>;
   items: SideMenuItem[];
   bottomItems: SideMenuItem[] | undefined;
   position: SideMenuPosition;
   withSideBar: boolean;
};

const sideMenuContext = createContext<SideMenuContext | undefined>(undefined);

const SideMenuContextProvider = sideMenuContext.Provider;
const useSideMenuContext = () => {
   const context = useContext(sideMenuContext);

   if (!context) {
      throw new Error("`useSideMenuContext` must be used within a `<SideMenuContextProvider>` component");
   }

   return context;
};

export type SideMenuItem = {
   text: string;
   hidden?: boolean;
} & (
   | {
        type: "item";
        iconName?: IconName | AnyOtherString;
        leftElement?: ((item: SideMenuItem, isActive: boolean) => React.ReactNode) | React.ReactNode;
        href?: string;
        disabled?: boolean;
        withDot?: boolean;
        children?: SideMenuItem[];
        /** @default true */
        onClickCloseSideMenu?: boolean;
        onClick?: (item: SideMenuItem) => void;
     }
   | {
        type: "divider";
        shortText?: string;
     }
);

export type SideMenuPosition = "left" | "right";

const getItemKey = (item: SideMenuItem, index: number) =>
   `${item.type}-${item.text}-${item.type === "item" ? (item.href ?? "") : ""}-${index}`;

type MenuItemTypeItemProps = {
   item: Extract<SideMenuItem, { type: "item" }>;
   backgroundColor?: React.CSSProperties["backgroundColor"];
   activeItemColor?: string;
   hoverItemColor?: string;
   location: Location;
   onClick?: () => void;
};

const MenuItemTypeItem = memo(function MenuItemTypeItem({
   item,
   backgroundColor,
   activeItemColor,
   hoverItemColor,
   location,
   onClick,
}: MenuItemTypeItemProps) {
   const theme = useTheme();
   const mediaQuery = useMediaQuery();
   const { components, sideMenuIsCollapsed, setSideMenuIsCollapsed } = useBetterHtmlContextInternal();
   const { colorTheme } = useBetterCoreContext();

   const { activeItem, setActiveItem } = useSideMenuContext();

   const [isOpened, setIsOpened] = useBooleanState();

   const isCollapsed = sideMenuIsCollapsed && !mediaQuery.size1000;

   const onClickElement = useCallback(() => {
      if (item.disabled) return;

      if (!item.children) setActiveItem((oldValue) => (oldValue?.href === item.href ? oldValue : undefined));

      if (item.children) {
         setSideMenuIsCollapsed.setFalse();

         if (isCollapsed) {
            setTimeout(setIsOpened.setTrue, 0.1 * 1000);
         } else if (item.href) {
            const isOnPage =
               location.pathname === "/"
                  ? location.pathname === item.href
                  : location.pathname.startsWith(item.href) && item.href !== "/";

            if (isOnPage) setIsOpened.toggle();
            else setIsOpened.setTrue();
         } else {
            setIsOpened.toggle();
         }
      } else {
         if (item.onClickCloseSideMenu !== false) onClick?.();
         item.onClick?.(item);
      }
   }, [onClick, item, isCollapsed, location.pathname]);

   const childrenHaveDot = useMemo<boolean>(
      () => item.children?.some((child) => child.type === "item" && child.withDot) ?? false,
      [item],
   );

   const isActive = activeItem && item.href && activeItem.href === item.href;

   const readyBackgroundColor = backgroundColor ?? theme.colors.backgroundContent;

   const iconSize = 16;
   const paddingBlock = theme.styles.gap;
   const paddingLeft = theme.styles.gap + 2;
   const iconGap = theme.styles.gap;
   const lineHeight = 20;

   const lineWidth = 2;
   const lineEndRadius = iconSize / 2 + iconGap * 2;

   const backgroundColorContrast = activeItemColor ? calculateColorContrast(activeItemColor, theme.colors.primary) : 21;

   const content = (
      <Tooltip
         content={
            <Div.row alignItems="center" gap={theme.styles.gap}>
               <Text whiteSpace="nowrap">{item.text}</Text>

               {item.children && <Icon name="chevronDown" color={theme.colors.textSecondary} size={14} />}
            </Div.row>
         }
         contentPointerEvents="none"
         withArrow
         childrenWrapperWidth="100%"
         disabled={!isCollapsed}
         position="right"
      >
         <Div.row
            alignItems="center"
            gap={iconGap}
            whiteSpace="nowrap"
            backgroundColor={
               isActive
                  ? (activeItemColor ??
                    (colorTheme === "dark"
                       ? lightenColor(theme.colors.primary, 0.7)
                       : lightenColor(theme.colors.primary, 0.85)))
                  : readyBackgroundColor
            }
            backgroundColorHover={isActive && activeItemColor ? undefined : hoverItemColor}
            borderRadius={theme.styles.borderRadius}
            paddingBlock={paddingBlock}
            paddingLeft={isCollapsed ? theme.styles.space : paddingLeft}
            paddingRight={theme.styles.space}
            filterHover={
               !hoverItemColor || isActive
                  ? `brightness(${colorTheme === "dark" ? (isActive ? 0.8 : 1.3) : isActive ? 0.8 : 0.95})`
                  : undefined
            }
            overflow={isCollapsed ? "hidden" : undefined}
            cursor={item.disabled ? "not-allowed" : "pointer"}
            opacity={item.disabled ? 0.6 : undefined}
            onClick={onClickElement}
         >
            {item.iconName ? (
               <Icon
                  name={item.iconName}
                  color={isActive && backgroundColorContrast < 7 ? theme.colors.base : theme.colors.primary}
                  size={iconSize}
                  flexShrink={0}
               />
            ) : typeof item.leftElement === "function" ? (
               item.leftElement?.(item, !!isActive)
            ) : (
               item.leftElement
            )}

            <Text
               flex={1}
               lineHeight={`${lineHeight}px`}
               color={
                  isActive
                     ? backgroundColorContrast < 7
                        ? theme.colors.base
                        : theme.colors.primary
                     : theme.colors.textPrimary
               }
               opacity={isCollapsed ? 0 : undefined}
               transition={theme.styles.transition}
            >
               {item.text}
            </Text>

            {item.children && (
               <Icon
                  name="chevronDown"
                  color={theme.colors.textSecondary}
                  size={14}
                  transform={isOpened ? "rotate(180deg)" : undefined}
                  transition={theme.styles.transition}
               />
            )}

            <Div
               position="absolute"
               top={(theme.styles.space - tabDotSize) / 2}
               right={(theme.styles.space - tabDotSize) / 2}
               width={tabDotSize}
               height={tabDotSize}
               backgroundColor={theme.colors.primary}
               borderRadius={999}
               opacity={item.withDot || (childrenHaveDot && !isOpened) ? 1 : 0}
               transition={theme.styles.transition}
            />
         </Div.row>
      </Tooltip>
   );

   useEffect(() => {
      if (!item.href) return;

      const isActive =
         location.pathname === "/"
            ? location.pathname === item.href
            : location.pathname.startsWith(item.href) && item.href !== "/";

      if (!isActive) return;

      setActiveItem((oldValue) => {
         const oldValueStillActive = oldValue
            ? location.pathname === "/"
               ? location.pathname === oldValue.href
               : location.pathname.startsWith(oldValue.href) && oldValue.href !== "/"
            : false;

         if (oldValue && oldValueStillActive && oldValue.length >= item.href!.length) return oldValue;

         return {
            href: item.href!,
            length: item.href!.length,
         };
      });
   }, [location.pathname]);
   useEffect(() => {
      if (!item.children) return;

      const toBeOpened =
         (item.href
            ? location.pathname === "/"
               ? location.pathname === item.href
               : location.pathname.startsWith(item.href) && item.href !== "/"
            : false) ||
         item.children.some((child) =>
            child.type === "item"
               ? child.href
                  ? location.pathname === "/"
                     ? location.pathname === child.href
                     : location.pathname.startsWith(child.href) && child.href !== "/"
                  : false
               : false,
         );

      if (!isCollapsed && toBeOpened) setIsOpened.setTrue();
   }, [item, isCollapsed, location.pathname]);
   useEffect(() => {
      if (!isCollapsed) return;

      setIsOpened.setFalse();
   }, [isCollapsed]);

   const LinkComponentTag = components.button?.tagReplacement?.linkComponent ?? "a";

   return (
      <>
         {item.href ? (
            <LinkComponentTag to={item.href} href={item.href} onClick={onClickElement}>
               {content}
            </LinkComponentTag>
         ) : (
            content
         )}

         {item.children && (
            <Div.column
               position="relative"
               maxHeight={isOpened ? 1000 : 0}
               gap={theme.styles.gap / 2}
               marginTop={isOpened ? theme.styles.gap / 2 : undefined}
               paddingLeft={paddingLeft + iconSize + iconGap}
               overflow="hidden"
               transition={`max-height ${theme.styles.transition}, margin-top ${theme.styles.transition}`}
            >
               {item.children.map((child, index) => (
                  <MenuItemComponent
                     item={child}
                     backgroundColor={readyBackgroundColor}
                     location={location}
                     onClick={onClick}
                     index={index}
                     key={getItemKey(child, index)}
                  />
               ))}

               <Div
                  position="absolute"
                  height={`calc(100% - ${paddingBlock + lineHeight / 2 + lineEndRadius / 2}px)`}
                  top={0}
                  left={paddingLeft + iconSize / 2}
                  zIndex={-1}
               >
                  <Div
                     position="relative"
                     width={lineWidth}
                     height="100%"
                     backgroundColor={theme.colors.border}
                     zIndex={1}
                  />
                  <Div
                     position="absolute"
                     width={lineEndRadius}
                     height={lineEndRadius}
                     top={`calc(100% - ${lineEndRadius / 2}px)`}
                     left={0}
                     border={`${lineWidth}px solid ${theme.colors.border}`}
                     borderRadius={999}
                     borderTopColor={readyBackgroundColor}
                     borderLeftColor={readyBackgroundColor}
                     borderRightColor={readyBackgroundColor}
                     transform="rotate(45deg)"
                  />
               </Div>
            </Div.column>
         )}
      </>
   );
});

type MenuItemTypeDividerProps = {
   item: Extract<SideMenuItem, { type: "divider" }>;
   index: number;
};

const MenuItemTypeDivider = memo(function MenuItemTypeDivider({ item, index }: MenuItemTypeDividerProps) {
   const theme = useTheme();
   const { sideMenuIsCollapsed } = useBetterHtmlContextInternal();

   const isCollapsed = sideMenuIsCollapsed && !item.shortText;
   const isFirst = index === 0;

   return (
      <Div.row
         maxHeight={!isCollapsed ? 30 : theme.styles.gap + 1}
         paddingTop={isFirst ? 0 : !isCollapsed ? theme.styles.space : theme.styles.gap}
         paddingInline={theme.styles.gap}
         overflow="hidden"
         transition={`max-height ${theme.styles.transition}, padding-top ${theme.styles.transition}`}
      >
         {(sideMenuIsCollapsed && item.shortText) || !sideMenuIsCollapsed ? (
            <Text
               width="100%"
               fontSize={12}
               fontWeight={700}
               textTransform="uppercase"
               textAlign={sideMenuIsCollapsed ? "center" : undefined}
               color={theme.colors.textSecondary}
               whiteSpace="nowrap"
            >
               {sideMenuIsCollapsed ? item.shortText : item.text}
            </Text>
         ) : !isFirst ? (
            <Divider.horizontal />
         ) : undefined}
      </Div.row>
   );
});

type MenuItemComponentProps = {
   item: SideMenuItem;
   backgroundColor?: React.CSSProperties["backgroundColor"];
   activeItemColor?: string;
   hoverItemColor?: string;
   location: Location;
   index: number;
   onClick?: () => void;
};

const MenuItemComponent = memo(function MenuItemComponent({ item, index, ...props }: MenuItemComponentProps) {
   return (
      <Div width="100%">
         {item.type === "item" ? (
            <MenuItemTypeItem item={item} {...props} />
         ) : item.type === "divider" ? (
            <MenuItemTypeDivider item={item} index={index} />
         ) : undefined}
      </Div>
   );
});

export type SideMenuProps = {
   items: SideMenuItem[];
   bottomItems?: SideMenuItem[];
   location: Location;
   /** @default "left" */
   position?: SideMenuPosition;
   topSpace?: number;
   logoAssetName?: AssetName | AnyOtherString;
   logoUrl?: string;
   logoText?: string;
   logoFontFamily?: string;
   collapsable?: boolean;
   withCloseButton?: boolean;
   widthMobileHandle?: boolean;
   absoluteComponent?: React.ReactNode;
   itemsAdditionalComponent?: React.ReactNode;
   betweenItemsAdditionalComponent?: React.ReactNode;
   bottomItemsAdditionalComponent?: React.ReactNode;
   border?: React.CSSProperties["border"];
   isLoading?: boolean;
   /** @default backgroundContent */
   backgroundColor?: React.CSSProperties["backgroundColor"];
   /** @default primary */
   activeItemColor?: string;
   hoverItemColor?: string;
   gap?: React.CSSProperties["gap"];
   paddingTop?: React.CSSProperties["paddingTop"];
   paddingBottom?: React.CSSProperties["paddingBottom"];
   /** @default "left" */
   mobileFoldToPosition?: "left" | "right";
   sideBar?: React.ReactNode;
   renderItemsHolder?: (items: React.ReactNode) => React.ReactNode;
   renderBottomItemsHolder?: (items: React.ReactNode) => React.ReactNode;
   children?: React.ReactNode;
};

type SideMenuComponentType = {
   (props: SideMenuProps): React.ReactElement;
   pageHolder: (props: SideMenuPageHolderProps) => React.ReactElement;
   burgerButton: (props: BurgerButtonProps) => React.ReactElement;
};

const SideMenuComponent: SideMenuComponentType = function SideMenu({
   items,
   bottomItems,
   location,
   position = "left",
   topSpace = 0,
   logoAssetName,
   logoUrl,
   logoText,
   logoFontFamily,
   collapsable,
   withCloseButton,
   widthMobileHandle,
   absoluteComponent,
   itemsAdditionalComponent,
   betweenItemsAdditionalComponent,
   bottomItemsAdditionalComponent,
   border,
   isLoading,
   backgroundColor,
   activeItemColor,
   hoverItemColor,
   gap,
   paddingTop,
   paddingBottom,
   mobileFoldToPosition = "left",
   sideBar,
   renderItemsHolder,
   renderBottomItemsHolder,
   children,
}: SideMenuProps) {
   const theme = useTheme();
   const mediaQuery = useMediaQuery();
   const { components, sideMenuIsCollapsed, setSideMenuIsCollapsed, sideMenuIsOpenMobile, setSideMenuIsOpenMobile } =
      useBetterHtmlContextInternal();

   const [activeItem, setActiveItem] = useState<SideMenuActiveItem>();
   const [itemsState, setItemsState] = useState<SideMenuItem[]>(items);
   const [bottomItemsState, setBottomItemsState] = useState<SideMenuItem[] | undefined>(bottomItems);

   const onClickXButton = useCallback(() => {
      setSideMenuIsOpenMobile.setFalse();
   }, []);

   const readyItems = useMemo(() => items.filter((item) => !item.hidden), [items]);
   const readyBottomItems = useMemo(() => bottomItems?.filter((item) => !item.hidden), [bottomItems]);

   const contextValue = useMemo<SideMenuContext>(
      () => ({
         activeItem,
         setActiveItem,
         items: itemsState,
         bottomItems: bottomItemsState,
         position,
         withSideBar: sideBar !== undefined,
      }),
      [activeItem, itemsState, bottomItemsState, position, sideBar],
   );

   const isCollapsable = collapsable && !mediaQuery.size1000;
   const isCollapsed = sideMenuIsCollapsed && !mediaQuery.size1000;

   const LinkComponentTag = components.button?.tagReplacement?.linkComponent ?? "a";
   const sideMenuWidth = components.sideMenu?.width ?? defaultSideMenuWidth;
   const sideMenuCollapsedWidth = theme.styles.space + theme.styles.space * 2 + 16 + theme.styles.space;

   const sideBarWidth = components.sideMenu?.width ?? defaultSideBarWidth;

   const readyBackgroundColor = backgroundColor ?? theme.colors.backgroundContent;
   const logoSize = sideMenuCollapsedWidth - theme.styles.space * 2;

   const readyBorder = border ?? `solid ${theme.styles.borderWidth}px ${theme.colors.border}`;
   const readyTransition = mediaQuery.size1000
      ? !isCollapsed
         ? `transform ${theme.styles.transition}`
         : "none"
      : theme.styles.transition;

   useEffect(() => {
      setItemsState(items);
   }, [items]);
   useEffect(() => {
      setBottomItemsState(bottomItems);
   }, [bottomItems]);

   const itemsComponent = (
      <Div.column
         width="100%"
         height="100%"
         overflowY={!isCollapsed ? "auto" : undefined}
         paddingInline={!renderItemsHolder ? theme.styles.space : undefined}
         paddingBottom={
            !renderItemsHolder ? (!isCollapsable && !readyBottomItems ? theme.styles.space : undefined) : undefined
         }
      >
         <Div.column gap={theme.styles.gap / 2}>
            {readyItems.map((item, index) => (
               <MenuItemComponent
                  item={item}
                  backgroundColor={readyBackgroundColor}
                  activeItemColor={activeItemColor}
                  hoverItemColor={hoverItemColor}
                  location={location}
                  onClick={onClickXButton}
                  index={index}
                  key={getItemKey(item, index)}
               />
            ))}
         </Div.column>
      </Div.column>
   );
   const bottomItemsComponent = (
      <Div.column
         borderTop={mediaQuery.size1000 ? `solid ${theme.styles.borderWidth}px ${theme.colors.border}` : undefined}
         gap={theme.styles.gap / 2}
         marginTop="auto"
         paddingTop={mediaQuery.size1000 ? theme.styles.space : undefined}
         paddingInline={!renderBottomItemsHolder ? theme.styles.space : undefined}
         paddingBottom={
            !renderBottomItemsHolder
               ? !isCollapsable
                  ? mediaQuery.size1000 && bottomItemsAdditionalComponent
                     ? 0
                     : theme.styles.space
                  : undefined
               : undefined
         }
      >
         {readyBottomItems?.map((item, index) => (
            <MenuItemComponent
               item={item}
               backgroundColor={readyBackgroundColor}
               activeItemColor={activeItemColor}
               hoverItemColor={hoverItemColor}
               location={location}
               onClick={onClickXButton}
               index={index}
               key={getItemKey(item, index)}
            />
         ))}
      </Div.column>
   );
   const sideBarComponent = sideBar ? (
      <Div
         width={sideBarWidth}
         height="100%"
         flexShrink={0}
         borderRight={position === "left" ? readyBorder : undefined}
         borderLeft={
            position === "right" ? (border ?? `solid ${theme.styles.borderWidth}px ${theme.colors.border}`) : undefined
         }
      >
         {sideBar}
      </Div>
   ) : (
      sideBar
   );

   return (
      <SideMenuContextProvider value={contextValue}>
         <Div.row
            as="aside"
            position="fixed"
            width={
               mediaQuery.size1000
                  ? "100%"
                  : (isCollapsed ? sideMenuCollapsedWidth : sideMenuWidth) + (sideBar ? sideBarWidth : 0)
            }
            height={`calc(100svh - ${topSpace}px)`}
            top={topSpace}
            left={position === "left" ? 0 : undefined}
            right={position === "right" ? 0 : undefined}
            backgroundColor={readyBackgroundColor}
            transform={
               !mediaQuery.size1000 || sideMenuIsOpenMobile
                  ? "translateX(0)"
                  : `translateX(${mobileFoldToPosition === "left" ? "-" : ""}100%)`
            }
            transition={readyTransition}
            userSelect="none"
            zIndex={10}
         >
            {position === "left" && sideBarComponent}

            <Div.column
               width={
                  mediaQuery.size1000
                     ? `calc(100% - ${sideBar ? sideBarWidth : 0}px)`
                     : isCollapsed
                       ? sideMenuCollapsedWidth
                       : sideMenuWidth
               }
               height="100%"
               borderRight={position === "left" ? readyBorder : undefined}
               borderLeft={
                  position === "right"
                     ? (border ?? `solid ${theme.styles.borderWidth}px ${theme.colors.border}`)
                     : undefined
               }
               flexShrink={0}
               paddingTop={paddingTop ?? (logoAssetName || logoUrl ? theme.styles.gap : theme.styles.space)}
               paddingBottom={paddingBottom}
               transition={readyTransition}
            >
               <Div.column width="100%" height="100%" gap={gap ?? theme.styles.space}>
                  {(logoAssetName || logoUrl || (withCloseButton && mediaQuery.size1000)) && (
                     <Div.row alignItems="center" paddingInline={theme.styles.space}>
                        {(logoAssetName || logoUrl) && (
                           <LinkComponentTag to="/" href="/" onClick={onClickXButton}>
                              <Div.row
                                 alignItems="center"
                                 width={sideMenuCollapsedWidth ? logoSize : undefined}
                                 height={logoSize}
                                 whiteSpace="nowrap"
                                 gap={theme.styles.gap}
                              >
                                 <Image
                                    name={logoAssetName}
                                    src={logoUrl}
                                    width={logoSize}
                                    height={logoSize}
                                    objectFit="contain"
                                 />

                                 {logoText && (
                                    <Text
                                       fontFamily={logoFontFamily}
                                       fontSize={22}
                                       fontWeight={800}
                                       opacity={!isCollapsed ? 1 : 0}
                                       transition={theme.styles.transition}
                                       userSelect="none"
                                       pointerEvents={isCollapsed ? "none" : undefined}
                                    >
                                       {logoText}
                                    </Text>
                                 )}
                              </Div.row>
                           </LinkComponentTag>
                        )}

                        {withCloseButton && mediaQuery.size1000 && (
                           <Button.icon icon="XMark" marginLeft="auto" onClick={onClickXButton} />
                        )}
                     </Div.row>
                  )}

                  {itemsAdditionalComponent}

                  {!isLoading ? (
                     <>
                        {renderItemsHolder ? renderItemsHolder(itemsComponent) : itemsComponent}

                        {betweenItemsAdditionalComponent}

                        {readyBottomItems && (
                           <>
                              {renderBottomItemsHolder
                                 ? renderBottomItemsHolder(bottomItemsComponent)
                                 : bottomItemsComponent}
                           </>
                        )}
                     </>
                  ) : (
                     <Div flex={1}>
                        <Loader.box text={isCollapsed ? "" : undefined} />
                     </Div>
                  )}

                  {bottomItemsAdditionalComponent}

                  {isCollapsable && (
                     <Div
                        borderTop={`solid ${theme.styles.borderWidth}px ${theme.colors.border}`}
                        marginTop={!readyBottomItems ? "auto" : undefined}
                        paddingInline={theme.styles.space}
                        paddingBlock={theme.styles.space}
                     >
                        <Div.row
                           alignItems="center"
                           justifyContent="center"
                           backgroundColor={readyBackgroundColor}
                           borderRadius={theme.styles.borderRadius}
                           cursor="pointer"
                           filterHover={filterHover().z1}
                           isTabAccessed
                           paddingBlock={theme.styles.gap}
                           onClick={setSideMenuIsCollapsed.toggle}
                        >
                           <Icon
                              name={position === "left" ? "chevronRight" : "chevronLeft"}
                              size={20}
                              color={theme.colors.textSecondary}
                              transform={`rotate(${isCollapsed ? 0 : 180}deg)`}
                              transition={theme.styles.transition}
                           />
                        </Div.row>
                     </Div>
                  )}
               </Div.column>

               {widthMobileHandle && (
                  <Div.row
                     position="absolute"
                     top={theme.styles.space}
                     left="100%"
                     backgroundColor={readyBackgroundColor}
                     border={`solid ${theme.styles.borderWidth}px ${theme.colors.border}`}
                     borderLeft="none"
                     borderTopRightRadius={theme.styles.borderRadius}
                     borderBottomRightRadius={theme.styles.borderRadius}
                     alignItems="center"
                     cursor="pointer"
                     opacity={!mediaQuery.size1000 ? 0 : undefined}
                     pointerEvents={!mediaQuery.size1000 ? "none" : undefined}
                     padding={theme.styles.gap}
                     paddingRight={(theme.styles.space + theme.styles.gap) / 2}
                     transform={!mediaQuery.size1000 ? "translateX(-100%)" : undefined}
                     transition={theme.styles.transition}
                     onClick={setSideMenuIsOpenMobile.toggle}
                  >
                     <Icon
                        name="chevronRight"
                        size={20}
                        color={theme.colors.textSecondary}
                        transform={sideMenuIsOpenMobile ? "rotate(180deg)" : undefined}
                        transition={theme.styles.transition}
                     />
                  </Div.row>
               )}

               {absoluteComponent && (
                  <Div position="absolute" top={0} left={0} pointerEvents="none" zIndex={2}>
                     <Div pointerEvents="all">{absoluteComponent}</Div>
                  </Div>
               )}
            </Div.column>

            {position === "right" && sideBarComponent}
         </Div.row>

         {children}
      </SideMenuContextProvider>
   );
};

type SideMenuPageHolderProps = PageHolderProps & {
   additionalTopComponent?: React.ReactNode;
   additionalBottomComponent?: React.ReactNode;
};

SideMenuComponent.pageHolder = function SideMenuPageHolder({
   additionalTopComponent,
   additionalBottomComponent,
   ...props
}) {
   const theme = useTheme();
   const mediaQuery = useMediaQuery();
   const { components, sideMenuIsCollapsed } = useBetterHtmlContextInternal();
   const { position, withSideBar } = useSideMenuContext();

   const sideMenuWidth = components.sideMenu?.width ?? defaultSideMenuWidth;
   const sideMenuCollapsedWidth = theme.styles.space + theme.styles.space * 2 + 16 + theme.styles.space;

   const sideBarWidth = components.sideMenu?.width ?? defaultSideBarWidth;

   const sideSpace = !mediaQuery.size1000
      ? (!sideMenuIsCollapsed ? sideMenuWidth : sideMenuCollapsedWidth) + (withSideBar ? sideBarWidth : 0)
      : undefined;

   return (
      <Div
         position="relative"
         width="100%"
         paddingLeft={position === "left" ? sideSpace : undefined}
         paddingRight={position === "right" ? sideSpace : undefined}
         transition={theme.styles.transition}
      >
         {additionalTopComponent}

         <PageHolder {...props} />

         {additionalBottomComponent}
      </Div>
   );
} as SideMenuComponentType["pageHolder"];

export type BurgerButtonProps = {
   /** @default "left" */
   position?: "left" | "center" | "right";
   /** @default theme.colors.border */
   color?: React.CSSProperties["color"];
   onClick?: (isOpened: boolean) => void;
};

SideMenuComponent.burgerButton = function BurgerButton({ position = "left", color, onClick }) {
   const theme = useTheme();
   const { sideMenuIsOpenMobile, setSideMenuIsOpenMobile } = useBetterHtmlContextInternal();

   const [isHovered, setIsHovered] = useBooleanState();

   const onClickElement = useCallback(() => {
      setSideMenuIsOpenMobile.toggle();

      onClick?.(!sideMenuIsOpenMobile);
   }, [onClick, sideMenuIsOpenMobile]);

   const width = 2;
   const backgroundColor = color ?? theme.colors.border;

   return (
      <Div
         position="relative"
         width={32}
         height={20}
         cursor="pointer"
         onMouseOver={setIsHovered.setTrue}
         onMouseLeave={setIsHovered.setFalse}
         onMouseOut={setIsHovered.setFalse}
         onClick={onClickElement}
      >
         <Div
            position="absolute"
            width={isHovered || sideMenuIsOpenMobile ? "100%" : "50%"}
            height={width}
            top={sideMenuIsOpenMobile ? `calc(50% - ${width / 2}px)` : 0}
            left={position === "left" ? 0 : position === "center" ? (sideMenuIsOpenMobile ? 0 : "50%") : "auto"}
            right={position === "right" ? 0 : undefined}
            backgroundColor={backgroundColor}
            borderRadius={999}
            transform={sideMenuIsOpenMobile ? "rotate(45deg)" : position === "center" ? "translateX(-50%)" : undefined}
            transition={theme.styles.transition}
         />
         <Div
            position="absolute"
            width={isHovered ? "100%" : "100%"}
            height={width}
            top="50%"
            left={position === "left" ? 0 : position === "center" ? "50%" : "auto"}
            right={position === "right" ? 0 : undefined}
            backgroundColor={backgroundColor}
            borderRadius={999}
            transform={`translateY(-50%)${position === "center" ? " translateX(-50%)" : ""}`}
            opacity={sideMenuIsOpenMobile ? 0 : undefined}
            transition={theme.styles.transition}
         />
         <Div
            position="absolute"
            width={isHovered || sideMenuIsOpenMobile ? "100%" : "75%"}
            height={width}
            bottom={sideMenuIsOpenMobile ? `calc(50% - ${width / 2}px)` : 0}
            left={position === "left" ? 0 : position === "center" ? (sideMenuIsOpenMobile ? 0 : "50%") : "auto"}
            right={position === "right" ? 0 : undefined}
            backgroundColor={backgroundColor}
            borderRadius={999}
            transform={sideMenuIsOpenMobile ? "rotate(-45deg)" : position === "center" ? "translateX(-50%)" : undefined}
            transition={theme.styles.transition}
         />
      </Div>
   );
} as SideMenuComponentType["burgerButton"];

const SideMenu = memo(SideMenuComponent) as any as typeof SideMenuComponent & {
   pageHolder: typeof SideMenuComponent.pageHolder;
   burgerButton: typeof SideMenuComponent.burgerButton;
};

SideMenu.pageHolder = SideMenuComponent.pageHolder;
SideMenu.burgerButton = SideMenuComponent.burgerButton;

export default SideMenu;
