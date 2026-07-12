import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "./App";

vi.mock("./components/dashboard", () => ({
  DashboardOverview: () => <section aria-label="总览图表">总览图表</section>,
}));

function renderRoute(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

describe("App routes and fund interactions", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => cleanup());

  it.each([
    ["/", "美股基金全景"],
    ["/nasdaq", "纳斯达克 100 被动基金"],
    ["/sp500", "标普 500 被动基金"],
    ["/active", "美股主动基金"],
    ["/etf", "场内 ETF（纳指 / 标普）"],
    ["/watchlist", "我的自选"],
  ])("renders %s", (route, heading) => {
    renderRoute(route);
    expect(screen.getByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
  });

  it("combines search and purchase-status filters", async () => {
    const user = userEvent.setup();
    renderRoute("/nasdaq");

    await user.type(screen.getByRole("searchbox", { name: "搜索基金" }), "易方达");
    const toolbar = screen.getByRole("region", { name: "基金搜索与筛选" });
    expect(toolbar).toHaveTextContent("3 只结果");

    await user.click(screen.getByRole("button", { name: /^暂停\s+1$/ }));
    expect(toolbar).toHaveTextContent("1 只结果");
    expect(screen.getByText("易方达纳斯达克100ETF联接(QDII-LOF)C")).toBeInTheDocument();
    expect(screen.queryByText("易方达纳斯达克100ETF联接(QDII-LOF)A")).not.toBeInTheDocument();
  });

  it("persists a favorite and displays it in the watchlist", async () => {
    const user = userEvent.setup();
    const firstRender = renderRoute("/nasdaq");

    await user.click(screen.getByRole("button", { name: "收藏广发纳斯达克100ETF联接(QDII)A" }));
    firstRender.unmount();
    renderRoute("/watchlist");

    expect(screen.getByText("广发纳斯达克100ETF联接(QDII)A")).toBeInTheDocument();
    expect(screen.getByText("1 只")).toBeInTheDocument();
  });

  it("opens the comparison drawer and limits the comparison model to fund codes", async () => {
    const user = userEvent.setup();
    renderRoute("/nasdaq");

    await user.click(screen.getByRole("button", { name: "加入对比广发纳斯达克100ETF联接(QDII)A" }));
    const dialog = screen.getByRole("dialog", { name: "基金对比" });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText("270042")).toBeInTheDocument();
  });
});
