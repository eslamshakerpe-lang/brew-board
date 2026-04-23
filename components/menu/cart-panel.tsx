type CartPanelProps = {
  children: React.ReactNode;
};

export function CartPanel({ children }: CartPanelProps) {
  return (
    <aside
      id="cart"
      className="glass-panel sticky top-28 rounded-[2rem] p-5 lg:p-6"
    >
      {children}
    </aside>
  );
}
