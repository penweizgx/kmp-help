# Collect Payment

**Target roles**: Campus Finance, Tenant Admin (requires `billing:charge:write`).

Go to **Student Billing → Collect Payment** (or click **Collect Payment** from a student's profile) to record tuition, materials, or deposit payments for an individual student.

<LocaleImage
  src="billing/charge.webp"
  alt="Collect Payment"
  caption="Collect payment: select campus and student, add fee items, verify the preview totals, and submit"
/>

## 1. Collection Steps

1. **Select campus & student**: Search by student name or ID and verify their current class.
2. **Add fee items & periods**: Choose fee items, quantities, or service periods, and apply any eligible deposit offsets.
3. **Review totals & payment channel**: Verify **billed amount, offsets, net received, and zero balance difference**, then select the payment channel.
4. **Confirm & keep receipt**: Submit once to generate the payment receipt.

::: warning Timeout Handling
If a submission times out, **do not submit again immediately**. Keep the operation reference, click **Verify Receipt**, or check **Billing Records** first to avoid duplicate charges.
:::
