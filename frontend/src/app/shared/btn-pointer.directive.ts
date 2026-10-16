import { Directive, ElementRef, HostListener } from '@angular/core';

/**
 * Faz o ícone do botão girar apontando pra onde o cursor está, escrevendo
 * o ângulo na custom property `--btn-angle` (lida por `.btn__icon` em
 * styles.scss). Usa o ângulo mais curto entre a posição atual e a nova,
 * pra a seta nunca "voltar" girando pelo caminho longo.
 */
@Directive({
  selector: '[appBtnPointer]',
  standalone: true
})
export class BtnPointerDirective {
  private static readonly RESET_ANGLE = -45;
  private lastAngle = BtnPointerDirective.RESET_ANGLE;

  constructor(private el: ElementRef<HTMLElement>) {}

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    const rect = this.el.nativeElement.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rawAngle = Math.atan2(event.clientY - cy, event.clientX - cx) * (180 / Math.PI);
    this.setAngle(this.shortestAngle(this.lastAngle, rawAngle));
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.setAngle(this.shortestAngle(this.lastAngle, BtnPointerDirective.RESET_ANGLE));
  }

  private setAngle(angle: number): void {
    this.lastAngle = angle;
    this.el.nativeElement.style.setProperty('--btn-angle', `${angle}deg`);
  }

  private shortestAngle(from: number, to: number): number {
    const diff = ((to - from + 540) % 360) - 180;
    return from + diff;
  }
}
