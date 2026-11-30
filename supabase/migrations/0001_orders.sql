-- Orders placed by customers on the public order form.
create table public.orders (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  phone         text not null check (phone ~ '^[0-9+() -]{7,20}$'),
  product       text not null check (product in ('layer_feed', 'starter_feed', 'hay_bale', 'mineral_block')),
  quantity      int  not null check (quantity between 1 and 50),
  fulfillment   text not null check (fulfillment in ('pickup', 'delivery')),
  address       text check (char_length(address) <= 200),
  status        text not null default 'new' check (status in ('new', 'confirmed', 'out_for_delivery', 'done', 'cancelled')),
  -- A delivery order must have an address.
  constraint delivery_needs_address check (fulfillment = 'pickup' or address is not null)
);

-- Staff are the logged-in users listed here. Being logged in alone is not enough.
create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.orders enable row level security;
alter table public.staff  enable row level security;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()));
$$;

-- Anyone (including anonymous visitors) may place an order, but only as a new order.
create policy "anyone can place a new order"
  on public.orders for insert
  to anon, authenticated
  with check (status = 'new');

-- Only staff can see orders. Customers cannot read anyone's order, including their own.
create policy "staff can read orders"
  on public.orders for select
  to authenticated
  using ((select public.is_staff()));

-- Only staff can change an order (e.g. its status).
create policy "staff can update orders"
  on public.orders for update
  to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

-- Staff can check their own staff row; nobody can edit the table from the app.
create policy "staff can see own row"
  on public.staff for select
  to authenticated
  using (user_id = (select auth.uid()));

-- No delete policy on orders: deleting is not possible through the API.
