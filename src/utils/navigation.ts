import type React from 'react';

/**
 * Navigation & Conversion links helper
 */

export const CONSULTATION_URL = 'https://naver.me/Gt1E1d5t';

/**
 * Opens the consultation application form in a new window/tab
 */
export const openConsultationPage = () => {
  if (typeof window !== 'undefined') {
    window.open(CONSULTATION_URL, '_blank', 'noopener,noreferrer');
  }
};

/**
 * Detects whether the current device is mobile or desktop/PC
 */
export const isMobileDevice = (): boolean => {
  if (typeof window === 'undefined') return false;

  // 1. User Agent check for mobile / tablet devices
  const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera || '';
  const isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(
    userAgent
  );
  if (isMobileUA) return true;

  // 2. Touch capability combined with mobile/tablet viewport width
  const hasTouchScreen = 'ontouchstart' in window || (navigator.maxTouchPoints && navigator.maxTouchPoints > 0);
  const isSmallScreen = window.matchMedia('(max-width: 1024px)').matches;
  if (hasTouchScreen && isSmallScreen) return true;

  return false;
};

/**
 * Handles phone number click according to platform:
 * - PC / Desktop: opens Naver form consultation URL in a new window
 * - Mobile: dials phone number directly via tel: protocol
 * - If phoneNumber is empty or not provided: do not execute / do not apply
 */
export const handlePhoneClick = (
  e: React.MouseEvent<HTMLElement>,
  phoneNumber?: string
) => {
  // 전화번호가 없으면 아무런 전화 연결 동작도 하지 않음
  if (!phoneNumber || !phoneNumber.trim()) {
    return;
  }

  e.preventDefault();

  if (isMobileDevice()) {
    // 모바일 환경: 전화로 바로 연결
    const cleanNumber = phoneNumber.replace(/[^0-9]/g, '');
    window.location.href = `tel:${cleanNumber || phoneNumber}`;
  } else {
    // PC 환경: 네이버 상담신청 주소로 새창 띄우기
    openConsultationPage();
  }
};
