export const generateImage = async (prompt) => {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
  const apiToken = process.env.CLOUDFLARE_API_TOKEN

  if (!accountId || !apiToken) {
    throw new Error("Cloudflare image generation is not configured.")
  }

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ prompt, steps: 4 })
    }
  )

  const data = await response.json()

  if (!response.ok || !data.success || !data.result?.image) {
    const errorMessage = data.errors?.map((error) => error.message).join("; ")
    throw new Error(errorMessage || "Cloudflare image generation failed.")
  }

  return Buffer.from(data.result.image, "base64")
}
