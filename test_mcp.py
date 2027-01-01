
import asyncio

from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client


async def main():
    async with streamablehttp_client(
        "http://127.0.0.1:8001/mcp"
    ) as (read_stream, write_stream, _):

        async with ClientSession(
            read_stream,
            write_stream
        ) as session:

            await session.initialize()

            # Create proposal
            print("\nCREATING PROPOSAL:")

            response = await session.call_tool(
                "create_proposal",
                arguments={
                    "client_id": 2,
                    "title": "E-commerce Website Development",
                    "amount": 75000,
                    "description": "Complete e-commerce website with product management, payment integration and admin dashboard.",
                    "status": "Draft"
                }
            )

            print(response)

            # Retrieve proposals
            print("\nVERIFYING PROPOSALS:")

            result = await session.call_tool(
                "list_proposals",
                arguments={}
            )

            print(result)

            # Update proposal status
            print("\nUPDATING PROPOSAL STATUS:")

            update = await session.call_tool(
                "update_proposal_status",
                arguments={
                    "proposal_id": 2,
                    "status": "Sent"
                }
            )

            print(update)

            # Verify updated proposal
            print("\nFINAL PROPOSAL RECORDS:")

            final_result = await session.call_tool(
                "list_proposals",
                arguments={}
            )

            print(final_result)


asyncio.run(main())
