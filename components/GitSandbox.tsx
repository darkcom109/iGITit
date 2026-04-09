"use client"

import { useEffect, useRef, useState } from "react"
import LightningFS from "@isomorphic-git/lightning-fs"
import * as git from "isomorphic-git"

const dir = "/repos/lesson-1"

export default function GitSandbox() {
    const [status, setStatus] = useState("Booting Sandbox...")
    const [test, setTest] = useState("")
    const initialisedRef = useRef(false)

    useEffect(() => {
        if (initialisedRef.current) return
        initialisedRef.current = true

        const fs = new LightningFS("igitit-sandbox", { wipe: true})
        const pfs = fs.promises

        async function setupRepo() {
            try {
                await pfs.mkdir("/repos")
                await pfs.mkdir(dir)

                await git.init({ fs, dir, defaultBranch: "main" })

                await git.setConfig({
                    fs,
                    dir,
                    path: "user.name",
                    value: "iGITit Learner",
                })

                await git.setConfig({
                    fs,
                    dir,
                    path: "user.email",
                    value: "learner@example.com"
                })

                const readmePath = `${dir}/README.md`

                await pfs.writeFile(
                    readmePath,
                    "# iGITit Sandbox\n\nThis repo was created in the browser"
                )

                await git.add({
                    fs, dir, filepath: "README.md",
                })

                await git.commit({
                    fs, dir, message: "initial commit"
                })

                await pfs.writeFile(
                    readmePath,
                    "# iGITit Sandbox\n\nThis repo was created in the browser THIS WAS ADDED "
                )

                await git.add({
                    fs, dir, filepath: "README.md"
                })

                const test = await git.status({
                    fs, dir, filepath: "README.md"
                })

                setTest(test)

                setStatus("Sandbox ready")
            }
            catch(error) {
                setStatus(
                    error instanceof Error ? `Sandbox Failed: ${error.message}` : "Sandbox Failed"
                )
            }
        }

        setupRepo()
    }, [])

    return (
        <div>
            <p>{status}</p>
            <p>{test}</p>
        </div>
    )
}