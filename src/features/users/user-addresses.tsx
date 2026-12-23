import { DataTable } from "@/components/data-table";

import { useViewedUser } from "./user-layout";

export default function UserAddresses() {
  const user = useViewedUser();

  return (
    <DataTable
      data={user.address}
      emptyText="No saved addresses."
      columns={[
        { header: "City", sort: (a) => a.city ?? "", cell: (a) => a.city || "—" },
        { header: "Street", cell: (a) => a.street || "—" },
        { header: "Phone", cell: (a) => a.phone || "—" },
      ]}
    />
  );
}
