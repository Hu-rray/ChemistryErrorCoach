# Chemistry Error Coach

Practice introductory stoichiometry in your browser. Submit a photo of your handwritten work or type your solution. The coach asks you to explain a correct answer or helps you find and correct a mistake. You can then try a new problem on your own.

**A TAMU API key is required to submit your own problems, read handwriting, receive AI feedback, and generate or grade practice problems.** Each user runs the app on their own Windows computer and configures their own authorized key.

## Before you start

- **TAMU access.** Ask your instructor or Texas A&M University (TAMU) project administrator for an API key authorized to use `gpt-6-astra` through the TAMU gateway. The repository includes a configuration template only. A personal OpenAI API key will not work.
- **Python.** Run `python --version` in PowerShell. The app has been tested with Python 3.11 and 3.14. If needed, install [Python for Windows](https://www.python.org/downloads/windows/) and open a new PowerShell window.
- **Internet access, a browser, and curl.** Run `curl.exe --version` in PowerShell to check that curl is available.

## Download and configure the app

1. On GitHub, select **Code → Download ZIP**. In File Explorer, right-click the ZIP file and select **Extract All**. Open the folder containing `server.py` and `Start-ChemistryCoach.cmd`.
2. Copy [`.env.example`](.env.example) in that folder and rename the copy to `.env`. If you already have a `.env` file, edit it instead. Enable **File name extensions** in File Explorer to make sure the file is named `.env`, not `.env.txt`.
3. Open `.env` in Notepad. Replace `your-tamu-billing-key` with your authorized TAMU key. Leave the gateway and model unchanged, then save the file.

   ```dotenv
   TAMU_OPENAI_API_KEY=your-tamu-billing-key
   TAMU_OPENAI_BASE_URL=https://gateway.api.tamu.ai/v1
   TAMU_MODEL=gpt-6-astra
   ```

**Keep your key private.** Git ignores `.env`. The template `.env.example` is shared through GitHub, so never put a real key in it.

## Start the app and verify access

1. Double-click **Start-ChemistryCoach.cmd** and keep the command window open. If your browser does not open automatically, visit [http://127.0.0.1:8017/](http://127.0.0.1:8017/) on the same computer.
2. Select **TAMU access** at the bottom of the page. Wait for **TAMU is connected**. If the check fails, see [Troubleshooting](#troubleshooting).
3. Select **Start a new problem** to begin. When you finish, double-click **Stop-ChemistryCoach.cmd**. Closing the browser tab leaves the server running.

The Windows launchers use Python 3.11 if installed in its default per-user location. Otherwise, they use the `python` command. The app uses the Python standard library. No additional Python packages or OCR software are required.

## Work through a problem

| Step | What to do |
| --- | --- |
| **Submit** | Choose **Start a new problem**. Use **Upload photos** or **Enter text**. A single photo can include both the question and your work. You can also upload separate photos. Cover names and student IDs first. |
| **Review** | Select **Review my work**. Check the equation, coefficients, units, molar masses, and calculation steps. Correct any uncertain text marked `[?]` before choosing **Confirm & analyze**. |
| **Learn** | Explain why your solution works if you answered correctly. Otherwise, answer the coach's question and revise your work. **Hint** and **Explain this step** are available when you need help. |
| **Practice** | Solve a new problem without hints. Type your reasoning or upload a photo. Enter the final number in the unit shown beside the field. |
| **Summary** | Compare your first answer, revision, and practice result. Select **Practice again** to try another problem of the same type. |

Going **Home** or refreshing the page clears work in progress.

### Submit handwritten practice work

1. Under **Try it on your own**, choose **Upload handwritten work** and select one clear photo. You can enlarge, replace, or remove the preview.
2. Select **Read photo**. TAMU transcribes the handwriting without grading it or offering hints.
3. If you already typed an answer, choose **Use transcription** to replace it or **Close** to keep it. Review **Show your reasoning** and **Final answer**. Correct any `[?]` marks and check that the number matches the displayed unit.
4. Select **Submit my work** to grade the contents of the fields. You can skip the photo and type directly into both fields.

### Choose another practice problem

The coach generates new problems with TAMU. It keeps the same type of unit conversion and avoids the original equation and the ten most recent equations. Use the reaction and molar masses displayed for each new problem.

Select **Different problem** to request another exercise. The app asks before replacing work you entered. An incorrect attempt or a trip back to the previous step keeps the current exercise. If generation fails, your existing work stays in place so you can retry.

## What the coach can check

Use a balanced reaction with a known amount of one reactant and all other reactants in excess. Ask for the mass or number of moles of one product. Include any molar masses supplied with the problem. Limiting-reactant and percent-yield problems are outside the current scope.

For your own problem, Python calculates the answer using the values extracted by TAMU. For practice, the app requests two candidates and shows the first that passes checks for atom balance, coefficients, and units. It uses a built-in table of atomic weights. These checks cannot guarantee chemical feasibility or perfect wording. Significant-figure formatting alone does not count as an error.

## Privacy, usage, and history

**What leaves your computer?** Selecting **Review my work** for photos or **Read photo** in practice sends images to TAMU. AI feedback and grading send the relevant problem and your work. Practice generation sends the problem text, solution, explanation, feedback, concept, and recent exercise details. It excludes the original photos. The app does not keep a photo archive. TAMU's data handling policies apply to submitted content.

**Where can I see token usage?** Select **TAMU** in the header. Reading handwriting, analyzing work, checking explanations, generating exercises, grading, and retries can consume tokens.

| View | What it shows |
| --- | --- |
| **This problem** | Tokens for the current problem. Starting another problem, going home, or refreshing resets this counter. |
| **This app** | Aggregate usage recorded by this installation in `coach-usage.sqlite3`. A `+` indicates missing usage data. Calls that receive no response may be absent. |
| **Shared TAMU project** | Monthly and project totals reported by TAMU, which can include other users and apps. Budget figures use TAMU's budget units. They do not indicate how many tokens remain. |

**How do I clear my history?** Open **How it works → Learning history** and select **Clear history**. The browser stores up to 100 completed session summaries and displays the latest ten. Clearing history also removes up to 64 recent exercise identifiers used to avoid repeats. It leaves app-wide token totals intact.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| The browser cannot open the app | Extract the ZIP first. Start the app and keep its command window open. Use the address shown there on the same computer. The local address will not connect a second device. |
| The launcher cannot find Python | Run `python --version` in a new PowerShell window. If the launcher still fails, open PowerShell in the extracted folder and run `python -B -X utf8 server.py` to see the error. |
| The app reports a missing TAMU key | Check that `.env` is beside `server.py` and that you replaced the placeholder in that file. Save it and select **TAMU access** again. |
| TAMU requests sign-in or denies access | Check your Cloudflare WARP connection and use **Sign in to TAMU** when prompted. If access still fails, ask your project administrator to verify gateway and model access. |
| Practice generation fails | Select **TAMU access** to check the connection. If the generated problem fails validation, retry to request a new one. |

## Run the local tests

From the extracted project folder, run the following command in PowerShell.

```powershell
python -B -m unittest test_coach test_practice test_usage
```
