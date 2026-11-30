import {
   memo,
   useCallback,
   useRef,
   useState,
   useEffect,
   useLayoutEffect,
   forwardRef,
   useImperativeHandle,
   useMemo,
} from "react";
import { createPortal } from "react-dom";
import { AnyOtherString, IconName, OmitProps, Theme, useTheme } from "react-better-core";
import styled, { css, RuleSet } from "styled-components";

import { ComponentPropWithRef } from "../types/components";

import Div, { DivProps } from "./Div";
import Text, { TextProps } from "./Text";
import Divider, { HorizontalDividerProps } from "./Divider";
import Icon from "./Icon";

type TooltipContainerProps = {
   theme: Theme;
   position: TooltipPosition;
   pointerEvents?: React.CSSProperties["pointerEvents"];
   isOpen: boolean;
};

const isStartAlign = (align?: TooltipAlign) => align === "left" || align === "top";

const tooltipClosedTransform = (props: TooltipContainerProps): Record<TooltipPosition, RuleSet<object>> => ({
   top: css`
      transform: translateY(${props.theme.styles.gap}px);
   `,
   bottom: css`
      transform: translateY(-${props.theme.styles.gap}px);
   `,
   left: css`
      transform: translateX(${props.theme.styles.gap}px);
   `,
   right: css`
      transform: translateX(-${props.theme.styles.gap}px);
   `,
});

const TooltipContainer = styled.div.withConfig({
   shouldForwardProp: (prop) => !["theme", "position", "pointerEvents", "isOpen"].includes(prop),
})<TooltipContainerProps>`
   position: fixed;
   top: 0;
   left: 0;
   opacity: ${(props) => (props.isOpen ? 1 : 0)};
   pointer-events: ${(props) => (props.isOpen ? props.pointerEvents : "none")};
   transition: ${(props) => props.theme.styles.transition};
   transition-property: opacity, transform;
   z-index: 1000;

   ${(props) => (props.isOpen ? "transform: none;" : tooltipClosedTransform(props)[props.position])}
`;

type TooltipPosition = "top" | "bottom" | "left" | "right";
type TooltipAlign = "left" | "center" | "right" | "top" | "bottom";

type ArrowProps = {
   position: TooltipPosition;
   align: TooltipAlign;
   sideSpace: number;
   size: number;
   color: string;
   isOpen: boolean;
};

const arrowStyle = (props: ArrowProps, borderWidth?: number): Record<TooltipPosition, DivProps> => ({
   top: {
      borderTopColor: props.color,
      borderBottom: 0,
      top: borderWidth ? -props.size : undefined,
      left: borderWidth
         ? -props.size + borderWidth * 2
         : props.align === "center"
           ? "50%"
           : props.align === "left"
             ? props.sideSpace
             : undefined,
      right: !borderWidth && props.align === "right" ? props.sideSpace : undefined,
      bottom: -props.size + 1,
      transform: !borderWidth && props.align === "center" ? "translateX(-50%)" : undefined,
   },
   bottom: {
      borderBottomColor: props.color,
      borderTop: 0,
      top: borderWidth ? borderWidth * 2 : -props.size + 1,
      left: borderWidth
         ? -props.size + borderWidth * 2
         : props.align === "center"
           ? "50%"
           : props.align === "left"
             ? props.sideSpace
             : undefined,
      right: !borderWidth && props.align === "right" ? props.sideSpace : undefined,
      transform: !borderWidth && props.align === "center" ? "translateX(-50%);" : undefined,
   },
   left: {
      borderLeftColor: props.color,
      borderRight: 0,
      top: borderWidth
         ? -props.size + borderWidth * 2
         : props.align === "center"
           ? "50%"
           : props.align === "top"
             ? props.sideSpace
             : undefined,
      bottom: !borderWidth && props.align === "bottom" ? props.sideSpace : undefined,
      left: borderWidth ? -props.size : undefined,
      right: -props.size + 1,
      transform: !borderWidth && props.align === "center" ? "translateY(-50%)" : undefined,
   },
   right: {
      borderRightColor: props.color,
      borderLeft: 0,
      top: borderWidth
         ? -props.size + borderWidth * 2
         : props.align === "center"
           ? "50%"
           : props.align === "top"
             ? props.sideSpace
             : undefined,
      bottom: !borderWidth && props.align === "bottom" ? props.sideSpace : undefined,
      left: borderWidth ? borderWidth * 2 : -props.size + 1,
      transform: !borderWidth && props.align === "center" ? "translateY(-50%);" : undefined,
   },
});

const Arrow = memo(function Arrow(props: ArrowProps) {
   const theme = useTheme();

   const { position, size } = props;

   const outerProps = useMemo<ArrowProps>(
      () => ({
         ...props,
         color: theme.colors.border,
      }),
      [props, theme],
   );

   const borderWidth = theme.styles.borderWidth;

   return (
      <Div
         position="absolute"
         width={0}
         height={0}
         border={`${size}px solid transparent`}
         {...arrowStyle(outerProps)[position]}
      >
         <Div
            position="absolute"
            width={0}
            height={0}
            border={`${size - borderWidth * 2}px solid transparent`}
            {...arrowStyle(props, borderWidth)[position]}
         />
      </Div>
   );
});

export type TooltipProps = {
   /** @default "bottom" */
   position?: TooltipPosition;
   /** @default "hover" */
   trigger?: "hover" | "click";
   /** @default "center" */
   align?: TooltipAlign;
   content: React.ReactNode;
   contentWidth?: React.CSSProperties["width"];
   contentMinWidth?: React.CSSProperties["minWidth"];
   contentPointerEvents?: React.CSSProperties["pointerEvents"];
   contentPaddingBlock?: React.CSSProperties["paddingBlock"];
   contentPaddingInline?: React.CSSProperties["paddingInline"];
   /** @default "fit-content" */
   childrenWrapperWidth?: React.CSSProperties["width"];
   childrenWrapperHeight?: React.CSSProperties["height"];
   disabled?: boolean;
   withArrow?: boolean;
   isSmall?: boolean;
   backgroundColor?: string;
   asContextMenu?: boolean;
   isTabAccessed?: boolean;
   onOpen?: () => void;
   onClose?: () => void;
   children: React.ReactNode;
};

export type TooltipRef = {
   isOpen: boolean;
   open: () => void;
   close: () => void;
};

type TooltipComponent = {
   (props: ComponentPropWithRef<TooltipRef, TooltipProps>): React.ReactElement;
   item: <Value>(props: ComponentPropWithRef<HTMLDivElement, TooltipItemProps<Value>>) => React.ReactElement;
   divider: (props: ComponentPropWithRef<HTMLDivElement, HorizontalDividerProps>) => React.ReactElement;
   sectionTitle: (props: ComponentPropWithRef<HTMLParagraphElement, TooltipSectionTitleProps>) => React.ReactElement;
};

const TooltipComponent: TooltipComponent = forwardRef(function Tooltip(
   {
      position = "bottom",
      trigger = "hover",
      align = "center",
      content,
      contentWidth,
      contentMinWidth,
      contentPointerEvents = "auto",
      contentPaddingBlock,
      contentPaddingInline,
      childrenWrapperWidth = "fit-content",
      childrenWrapperHeight,
      disabled,
      withArrow,
      isSmall,
      backgroundColor,
      asContextMenu,
      isTabAccessed,
      onOpen,
      onClose,
      children,
   }: TooltipProps,
   ref: React.ForwardedRef<TooltipRef>,
) {
   const theme = useTheme();

   const wrapperRef = useRef<HTMLDivElement>(null);
   const triggerHolderRef = useRef<HTMLDivElement>(null);
   const contentRef = useRef<HTMLDivElement>(null);
   const tooltipContainerRef = useRef<HTMLDivElement>(null);

   const closeTimerRef = useRef<number>(undefined);

   const [isOpen, setIsOpen] = useState<boolean>(false);
   const [isOpenLate, setIsOpenLate] = useState<boolean>(false);
   const [portalTarget, setPortalTarget] = useState<HTMLElement>();

   const arrowSize = withArrow ? theme.styles.gap : 0;
   const gap = theme.styles.gap / 2;

   const outsideScreenGap = theme.styles.gap / 2;
   const totalGap = arrowSize + gap;
   const arrowSideSpace = theme.styles.borderRadius;
   const arrowAnchorOffset = withArrow ? arrowSideSpace + arrowSize : 0;

   const openTooltip = useCallback(() => {
      if (disabled) return;
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);

      setIsOpen(true);
      setIsOpenLate(true);

      onOpen?.();
   }, [disabled, onOpen]);
   const closeTooltip = useCallback(() => {
      setIsOpen(false);
      closeTimerRef.current = setTimeout(() => setIsOpenLate(false), 300);

      onClose?.();
   }, [onClose]);
   const onMouseEnter = useCallback(() => {
      if (trigger === "hover") openTooltip();
   }, [trigger, openTooltip]);
   const onMouseLeave = useCallback(() => {
      if (trigger === "hover") closeTooltip();
   }, [trigger, closeTooltip]);
   const onClickHolder = useCallback(
      (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
         if (trigger !== "click") return;
         if (!triggerHolderRef.current?.contains(event.target as Node)) return;

         if (!isOpen) openTooltip();
         else closeTooltip();
      },
      [trigger, openTooltip, isOpen, closeTooltip],
   );
   const onClickOutside = useCallback(
      (event: MouseEvent) => {
         if (!isOpen) return;
         if (trigger !== "click") return;

         if (
            !contentRef.current?.contains(event.target as Node) &&
            !triggerHolderRef.current?.contains(event.target as Node)
         ) {
            closeTooltip();
         }
      },
      [trigger, isOpen, closeTooltip],
   );
   const updateContainerPosition = useCallback(() => {
      if (!wrapperRef.current || !contentRef.current || !tooltipContainerRef.current) return;

      const wrapperRect = wrapperRef.current.getBoundingClientRect();
      const contentWidth = contentRef.current.offsetWidth;
      const contentHeight = contentRef.current.offsetHeight;

      const getCrossAxisStart = (wrapperStart: number, wrapperSize: number, contentSize: number) => {
         const wrapperCenter = wrapperStart + wrapperSize / 2;

         if (align === "center") return wrapperCenter - contentSize / 2;
         if (isStartAlign(align)) return arrowAnchorOffset ? wrapperCenter - arrowAnchorOffset : wrapperStart;

         return arrowAnchorOffset
            ? wrapperCenter + arrowAnchorOffset - contentSize
            : wrapperStart + wrapperSize - contentSize;
      };

      let expectedLeft: number;
      let expectedTop: number;

      if (position === "top" || position === "bottom") {
         expectedTop = position === "top" ? wrapperRect.top - totalGap - contentHeight : wrapperRect.bottom + totalGap;
         expectedLeft = getCrossAxisStart(wrapperRect.left, wrapperRect.width, contentWidth);
      } else {
         expectedLeft = position === "left" ? wrapperRect.left - totalGap - contentWidth : wrapperRect.right + totalGap;
         expectedTop = getCrossAxisStart(wrapperRect.top, wrapperRect.height, contentHeight);
      }

      const getShift = (start: number, size: number, viewportSize: number) => {
         if (start < outsideScreenGap) return outsideScreenGap - start;
         if (start + size > viewportSize - outsideScreenGap) return viewportSize - outsideScreenGap - (start + size);
         return 0;
      };

      const shiftX = getShift(expectedLeft, contentWidth, window.innerWidth);
      const shiftY = getShift(expectedTop, contentHeight, window.innerHeight);

      tooltipContainerRef.current.style.left = `${expectedLeft + shiftX}px`;
      tooltipContainerRef.current.style.top = `${expectedTop + shiftY}px`;
   }, [position, align, totalGap, outsideScreenGap, arrowAnchorOffset]);

   useEffect(() => {
      if (trigger === "click") {
         document.addEventListener("mousedown", onClickOutside, true);

         return () => {
            document.removeEventListener("mousedown", onClickOutside, true);
         };
      }
   }, [trigger, onClickOutside]);
   useEffect(() => {
      if (!disabled) return;

      closeTooltip();
   }, [disabled]);
   useLayoutEffect(() => {
      if (!isOpen) return;

      updateContainerPosition();

      window.addEventListener("scroll", updateContainerPosition, true);
      window.addEventListener("resize", updateContainerPosition);

      return () => {
         window.removeEventListener("scroll", updateContainerPosition, true);
         window.removeEventListener("resize", updateContainerPosition);
      };
   }, [isOpen, updateContainerPosition]);

   useLayoutEffect(() => {
      setPortalTarget((wrapperRef.current?.closest("dialog") as HTMLElement | null) ?? document.body);
   }, []);

   useImperativeHandle(ref, (): TooltipRef => {
      return {
         isOpen,
         open: openTooltip,
         close: closeTooltip,
      };
   }, [isOpen, openTooltip, closeTooltip]);

   return (
      <Div
         position="relative"
         width={childrenWrapperWidth}
         height={childrenWrapperHeight}
         onClick={onClickHolder}
         onMouseEnter={onMouseEnter}
         onMouseLeave={onMouseLeave}
         ref={wrapperRef}
      >
         <Div
            width={childrenWrapperWidth !== undefined ? "100%" : undefined}
            height={childrenWrapperHeight !== undefined ? "100%" : undefined}
            isTabAccessed={isTabAccessed}
            ref={triggerHolderRef}
         >
            {children}
         </Div>

         {portalTarget &&
            createPortal(
               <TooltipContainer
                  theme={theme}
                  position={position}
                  pointerEvents={contentPointerEvents}
                  isOpen={isOpen}
                  role="tooltip"
                  ref={tooltipContainerRef}
               >
                  {(isOpen || isOpenLate) && (
                     <Div position="relative" ref={contentRef}>
                        <Div.box
                           position="relative"
                           width={contentWidth}
                           minWidth={contentMinWidth}
                           backgroundColor={backgroundColor ?? theme.colors.backgroundContent}
                           boxShadow="0px 10px 20px #00000020"
                           paddingBlock={contentPaddingBlock ?? (isSmall ? theme.styles.gap / 2 : theme.styles.gap)}
                           paddingInline={
                              contentPaddingInline ??
                              (asContextMenu ? 0 : isSmall ? theme.styles.space / 2 : theme.styles.space)
                           }
                           overflow={asContextMenu ? "hidden" : undefined}
                        >
                           {content}
                        </Div.box>

                        <Div
                           position="absolute"
                           width={position === "left" || position === "right" ? totalGap : "100%"}
                           height={position === "top" || position === "bottom" ? totalGap : "100%"}
                           top={position === "top" ? "100%" : position === "bottom" ? undefined : 0}
                           bottom={position === "bottom" ? "100%" : position === "top" ? undefined : 0}
                           left={position === "left" ? "100%" : position === "right" ? undefined : 0}
                           right={position === "right" ? "100%" : position === "left" ? undefined : 0}
                           borderTopLeftRadius={999}
                           borderTopRightRadius={999}
                        />

                        {withArrow && (
                           <Arrow
                              position={position}
                              align={align}
                              sideSpace={arrowSideSpace}
                              size={arrowSize}
                              color={backgroundColor ?? theme.colors.backgroundContent}
                              isOpen={isOpen}
                           />
                        )}
                     </Div>
                  )}
               </TooltipContainer>,
               portalTarget,
            )}
      </Div>
   );
}) as any;

type TooltipItemProps<Value = unknown> = {
   icon?: IconName | AnyOtherString;
   iconColor?: string;
   text?: string;
   textColor?: string;
   description?: string;
   isActive?: boolean;
   value?: Value;
   id?: string;
   disabled?: boolean;
   onClick?: (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => void;
   onClickWithValue?: (value: Value, event: React.MouseEvent<HTMLDivElement, MouseEvent>) => void;
};

TooltipComponent.item = forwardRef(function Item<Value>(
   {
      icon,
      iconColor,
      text,
      textColor,
      description,
      isActive,
      value,
      id,
      disabled,
      onClick,
      onClickWithValue,
   }: TooltipItemProps<Value>,
   ref: React.ForwardedRef<HTMLDivElement>,
) {
   const theme = useTheme();

   return (
      <Div.row
         alignItems="center"
         gap={theme.styles.space}
         backgroundColor={theme.colors.backgroundContent}
         filterHover={!disabled ? "brightness(0.9)" : "brightness(0.94)"}
         paddingBlock={theme.styles.gap}
         paddingInline={theme.styles.space}
         cursor={disabled ? "not-allowed" : "pointer"}
         isTabAccessed
         id={id}
         opacity={disabled ? 0.4 : undefined}
         value={value}
         onClick={!disabled ? onClick : undefined}
         onClickWithValue={!disabled ? onClickWithValue : undefined}
         ref={ref}
      >
         {icon && <Icon name={icon} color={iconColor ?? (!isActive ? theme.colors.textSecondary : undefined)} />}

         <Div.column flex={1} gap={theme.styles.gap / 2}>
            <Text fontWeight={isActive ? 700 : undefined} color={textColor ?? theme.colors.textPrimary}>
               {text}
            </Text>
            {description && (
               <Text fontSize={14} color={theme.colors.textSecondary}>
                  {description}
               </Text>
            )}
         </Div.column>
      </Div.row>
   );
}) as TooltipComponent["item"];

TooltipComponent.divider = forwardRef(function DividerComponent(props, ref) {
   const theme = useTheme();

   return (
      <Divider.horizontal
         width={theme.styles.borderWidth === 0 ? 1 : theme.styles.borderWidth}
         marginBlock={theme.styles.gap}
         {...props}
         ref={ref}
      />
   );
}) as TooltipComponent["divider"];

type TooltipSectionTitleProps = OmitProps<TextProps, "children"> & {
   text?: string;
};

TooltipComponent.sectionTitle = forwardRef(function SectionTitle({ text, ...props }, ref) {
   const theme = useTheme();

   return (
      <Text
         fontSize={12}
         fontWeight={700}
         textTransform="uppercase"
         marginBlock={theme.styles.gap / 2}
         marginInline={theme.styles.space}
         {...props}
         ref={ref}
      >
         {text}
      </Text>
   );
}) as TooltipComponent["sectionTitle"];

const Tooltip = memo(TooltipComponent) as any as typeof TooltipComponent & {
   item: typeof TooltipComponent.item;
   divider: typeof TooltipComponent.divider;
   sectionTitle: typeof TooltipComponent.sectionTitle;
};

Tooltip.item = TooltipComponent.item;
Tooltip.divider = TooltipComponent.divider;
Tooltip.sectionTitle = TooltipComponent.sectionTitle;

export default Tooltip;
