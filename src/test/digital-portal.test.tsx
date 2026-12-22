import { fireEvent, render, screen } from "@testing-library/react";
import { describe,it,expect,vi } from "vitest";
import type { AnchorHTMLAttributes } from "react";
import { DigitalPortal, PORTAL_ART } from "@/components/hero/DigitalPortal";
vi.mock("@tanstack/react-router",()=>({Link:({to,hash,...props}:AnchorHTMLAttributes<HTMLAnchorElement>&{to:string;hash:string})=><a href={to+(hash?"#"+hash:"")} {...props}/>}));
describe("Digital Portal",()=>{
 it("preserva navegação real e usa a imagem aprovada em vez do vídeo",()=>{
  const {container}=render(<DigitalPortal/>);
  expect(screen.getByRole("heading",{level:1})).toHaveTextContent("ALAN ALVES DEV");
  expect(screen.getByRole("link",{name:"Ver Projetos"})).toHaveAttribute("href","/#projetos");
  expect(screen.getByRole("link",{name:"Falar no WhatsApp"}).getAttribute("href")).toContain("wa.me/5551999938323");
  expect(container.querySelector("img")?.getAttribute("src")).toBe(PORTAL_ART);
  expect(container.querySelector("video")).toBeNull();
  const section=screen.getByRole("region",{name:"Alan Alves Dev — Digital Portal"});
  expect(section).toHaveAttribute("data-ready","false");
  fireEvent.load(container.querySelector("img")!);
  expect(section).toHaveAttribute("data-ready","true");
  const pause=screen.getByRole("button",{name:"Pausar animação"});
  fireEvent.click(pause);
  expect(pause).toHaveAttribute("aria-pressed","true");
  expect(section).toHaveAttribute("data-motion","false");
  fireEvent.error(container.querySelector("img")!);
  expect(section).toHaveAttribute("data-ready","false");
 });
});
