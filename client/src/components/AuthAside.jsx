// The ink panel on the left of Login and Signup. Brand, a stack of paper
// tickets, and the line that sets the tone for the page.

import React from 'react';
import Brand from './Brand';
import TicketStub from './TicketStub';

export default function AuthAside({ kicker, title, body }) {
  return (
    <aside className="relative hidden overflow-hidden bg-ink p-10 text-paper lg:flex lg:flex-col lg:justify-between xl:p-14">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: 'radial-gradient(rgb(244 241 234) 1px, transparent 1px)',
          backgroundSize: '18px 18px'
        }}
        aria-hidden
      />

      <div className="relative">
        <Brand to="/landing" onDark size={30} sub="Kitchen Display System" />
      </div>

      <div className="relative">
        <div className="relative mb-12 h-[236px]" aria-hidden>
          <TicketStub
            table="09"
            items="1× Smokehouse Burger&#10;1× Cola"
            time="04:52"
            tone="ink"
            className="absolute left-0 top-0 w-[236px] rotate-[-4deg]"
          />
          <TicketStub
            table="12"
            items="2× Classic Cheeseburger&#10;1× French Fries"
            time="02:14"
            tone="amber"
            className="absolute left-[120px] top-[88px] w-[236px] rotate-[2deg]"
          />
          <TicketStub
            table="07"
            items="1× Chicken Sandwich&#10;1× Lemonade"
            time="00:41"
            tone="green"
            className="absolute right-0 top-[176px] w-[236px] rotate-[-2deg]"
          />
        </div>

        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-accent">{kicker}</p>
        <h2 className="display mt-3 text-[42px] xl:text-[52px]">{title}</h2>
        <p className="mt-4 max-w-[42ch] text-[15px] leading-relaxed text-paper/65">{body}</p>
      </div>

      <div className="relative flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/45">
        <span>Server</span>
        <span className="h-1 w-1 rounded-full bg-paper/30" />
        <span>Kitchen</span>
        <span className="h-1 w-1 rounded-full bg-paper/30" />
        <span>Admin</span>
      </div>
    </aside>
  );
}
