/**
 * Analytics event taxonomy.
 * ------------------------------------------------------------------
 * The discriminated union is the **only** way an event is expressed, and it has
 * no field for form input — privacy is enforced by the type system:
 *
 *   - `search_query` carries `{ query_length, results_count }`, never the raw term.
 *   - `form_error` carries `{ form, field }` — a field *name*, never a value.
 *
 * No `guestName` / `guestEmail` / user id / email ever appears in a payload.
 */

export type AnalyticsEvent =
  | { name: "page_view"; props: { path: string } }
  | { name: "event_detail_view"; props: { slug: string } }
  | { name: "register_start"; props: { slug: string } }
  | { name: "register_complete"; props: { slug: string } }
  | {
      name: "cta_click";
      props: { target: "sign_in" | "get_involved" | "join"; location?: string };
    }
  | { name: "nav_click"; props: { item: string } }
  | { name: "search_query"; props: { query_length: number; results_count: number } }
  | { name: "form_error"; props: { form: string; field: string } }
  | { name: "gallery_open"; props: { slug?: string } }
  | { name: "lightbox_open"; props: { slug?: string } }
  | { name: "not_found"; props: { path: string } }
  | { name: "og_missing"; props: { path: string } };

export type AnalyticsEventName = AnalyticsEvent["name"];
