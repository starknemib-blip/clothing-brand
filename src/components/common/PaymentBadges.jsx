'use client';

export default function PaymentBadges({ className = '' }) {
  return (
    <ul className={`flex flex-wrap items-center gap-2 ${className}`}>
      {/* Razorpay */}
      <li
        title="Razorpay"
        className="h-[30px] px-2.5 bg-[#072654] rounded-[3px] flex items-center justify-center shadow-xs"
      >
        <svg viewBox="0 0 92 22" className="h-[15px] w-auto" aria-label="Razorpay">
          <path d="M13.8 2L8.6 19.6H4.7L8.3 7.6L3.2 10.7L4.4 6.7L13.8 2Z" fill="#3395FF" />
          <path d="M16.9 2L11.7 19.6H8.8L14 2H16.9Z" fill="#528FF0" />
          <text
            x="21"
            y="15.5"
            fill="#FFFFFF"
            fontFamily="Lato, Arial, sans-serif"
            fontWeight="800"
            fontStyle="italic"
            fontSize="12.5"
            letterSpacing="0.2"
          >
            Razorpay
          </text>
        </svg>
      </li>

      {/* UPI */}
      <li
        title="UPI"
        className="h-[30px] px-2 bg-white rounded-[3px] flex items-center justify-center border border-[#e5e5e5]"
      >
        <svg viewBox="0 0 64 22" className="h-[16px] w-auto" aria-label="UPI">
          <text
            x="4"
            y="16.5"
            fill="#4B4F56"
            fontFamily="Lato, Arial, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="15"
          >
            UPI
          </text>
          <polygon points="44,4 52,11 41,18 45,11" fill="#F37920" />
          <polygon points="50,4 58,11 47,18 51,11" fill="#098040" />
        </svg>
      </li>

      {/* Visa */}
      <li
        title="Visa"
        className="h-[30px] w-[48px] bg-[#1A1F71] rounded-[3px] flex items-center justify-center"
      >
        <svg viewBox="0 0 56 22" className="h-[15px] w-auto" aria-label="Visa">
          <polygon points="3,5 12,5 10.5,8.5 4.5,8.5" fill="#F7B600" />
          <text
            x="8"
            y="16.5"
            fill="#FFFFFF"
            fontFamily="Lato, Arial, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="15.5"
            letterSpacing="0.5"
          >
            VISA
          </text>
        </svg>
      </li>

      {/* Mastercard */}
      <li
        title="Mastercard"
        className="h-[30px] w-[48px] bg-white rounded-[3px] flex items-center justify-center border border-[#e5e5e5]"
      >
        <svg viewBox="0 0 46 28" className="h-[20px] w-auto" aria-label="Mastercard">
          <circle cx="16.5" cy="14" r="9.5" fill="#EB001B" />
          <circle cx="29.5" cy="14" r="9.5" fill="#F79E1B" />
          <path
            d="M23 6.55a9.48 9.48 0 0 0 0 14.9 9.48 9.48 0 0 0 0-14.9Z"
            fill="#FF5F00"
          />
        </svg>
      </li>

      {/* RuPay */}
      <li
        title="RuPay"
        className="h-[30px] px-2 bg-white rounded-[3px] flex items-center justify-center border border-[#e5e5e5]"
      >
        <svg viewBox="0 0 74 22" className="h-[15px] w-auto" aria-label="RuPay">
          <text
            x="3"
            y="16"
            fill="#1D3A8A"
            fontFamily="Lato, Arial, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="14"
          >
            RuPay
          </text>
          <polygon points="56,4 64,11 54,18 57.5,11" fill="#F37920" />
          <polygon points="61,4 69,11 59,18 62.5,11" fill="#098040" />
        </svg>
      </li>

      {/* American Express */}
      <li
        title="American Express"
        className="h-[30px] w-[48px] bg-[#2E77BC] rounded-[3px] flex items-center justify-center"
      >
        <svg viewBox="0 0 54 22" className="h-[13px] w-auto" aria-label="American Express">
          <text
            x="5"
            y="15"
            fill="#FFFFFF"
            fontFamily="Lato, Arial, sans-serif"
            fontWeight="900"
            fontSize="12"
            letterSpacing="0.5"
          >
            AMEX
          </text>
        </svg>
      </li>
    </ul>
  );
}
