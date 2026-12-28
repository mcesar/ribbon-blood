#!/bin/bash
# note
x="a $HOME ${y} b"
if [ -n "$x" ]; then
  echo 'lit' "$(cat file)" # why
fi
