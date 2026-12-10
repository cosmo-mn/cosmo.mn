declare module "page-flip" {
  export type FlipOrientation = "portrait" | "landscape";

  export interface FlipSetting {
    width: number;
    height: number;
    size?: "fixed" | "stretch";
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    autoSize?: boolean;
    showCover?: boolean;
    usePortrait?: boolean;
    drawShadow?: boolean;
    maxShadowOpacity?: number;
    flippingTime?: number;
    mobileScrollSupport?: boolean;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
  }

  export interface FlipPage {
    setDensity(density: "soft" | "hard"): void;
  }

  export interface FlipEvent<T> {
    data: T;
  }

  export class PageFlip {
    constructor(element: HTMLElement, setting: FlipSetting);
    loadFromHTML(pages: HTMLElement[]): void;
    flipNext(): void;
    flipPrev(): void;
    turnToPage(pageIndex: number): void;
    getCurrentPageIndex(): number;
    getPage(pageIndex: number): FlipPage;
    getOrientation(): FlipOrientation;
    getSettings(): FlipSetting;
    getBoundsRect(): {
      left: number;
      top: number;
      width: number;
      height: number;
      pageWidth: number;
    };
    on(event: "flip", callback: (event: FlipEvent<number>) => void): this;
    on(
      event: "changeOrientation",
      callback: (event: FlipEvent<FlipOrientation>) => void,
    ): this;
    destroy(): void;
  }
}
